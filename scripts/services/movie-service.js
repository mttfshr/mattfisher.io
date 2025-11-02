/**
 * Movie Metadata Service
 * Fetches movie metadata from The Movie Database (TMDB) API
 *
 * API: https://developers.themoviedb.org/3
 * Supports both IMDb IDs and TMDB IDs
 *
 * Setup:
 * 1. Get API key from https://www.themoviedb.org/settings/api
 * 2. Add to .env: TMDB_API_KEY=your_api_key_here
 *
 * Spec: 002-social-bookmark-sync (extension - movie pins)
 */

class MovieService {
  constructor(apiKey = null) {
    this.apiKey = apiKey || process.env.TMDB_API_KEY;
    this.baseUrl = 'https://api.themoviedb.org/3';
    this.imageBaseUrl = 'https://image.tmdb.org/t/p';
  }

  /**
   * Get movie by IMDb ID
   * @param {string} imdbId - IMDb ID (e.g., tt0111161)
   * @returns {Promise<Object>} Movie metadata
   */
  async getByIMDbID(imdbId) {
    if (!this.apiKey) {
      throw new Error('TMDB API key not configured. Add TMDB_API_KEY to .env');
    }

    try {
      // First, find the movie by external ID (IMDb)
      const findResponse = await fetch(
        `${this.baseUrl}/find/${imdbId}?api_key=${this.apiKey}&external_source=imdb_id`
      );

      if (!findResponse.ok) {
        throw new Error(`TMDB API error: ${findResponse.status}`);
      }

      const findData = await findResponse.json();

      if (!findData.movie_results || findData.movie_results.length === 0) {
        throw new Error(`Movie not found for IMDb ID: ${imdbId}`);
      }

      const movie = findData.movie_results[0];

      // Get full details including credits
      return await this.getByTMDBID(movie.id);
    } catch (error) {
      console.error('Error fetching movie by IMDb ID:', error);
      throw error;
    }
  }

  /**
   * Get movie by TMDB ID
   * @param {number|string} tmdbId - TMDB movie ID
   * @returns {Promise<Object>} Movie metadata
   */
  async getByTMDBID(tmdbId) {
    if (!this.apiKey) {
      throw new Error('TMDB API key not configured. Add TMDB_API_KEY to .env');
    }

    try {
      // Get movie details with credits
      const response = await fetch(
        `${this.baseUrl}/movie/${tmdbId}?api_key=${this.apiKey}&append_to_response=credits`
      );

      if (!response.ok) {
        throw new Error(`TMDB API error: ${response.status}`);
      }

      const data = await response.json();

      return this.transformMovieData(data);
    } catch (error) {
      console.error('Error fetching movie by TMDB ID:', error);
      throw error;
    }
  }

  /**
   * Search for movies by title
   * @param {string} title - Movie title
   * @param {number} year - Release year (optional)
   * @returns {Promise<Array>} Array of matching movies
   */
  async searchByTitle(title, year = null) {
    if (!this.apiKey) {
      throw new Error('TMDB API key not configured. Add TMDB_API_KEY to .env');
    }

    try {
      let query = `query=${encodeURIComponent(title)}`;
      if (year) {
        query += `&year=${year}`;
      }

      const response = await fetch(
        `${this.baseUrl}/search/movie?api_key=${this.apiKey}&${query}`
      );

      if (!response.ok) {
        throw new Error(`TMDB API error: ${response.status}`);
      }

      const data = await response.json();

      if (!data.results || data.results.length === 0) {
        throw new Error(`No movies found for: ${title}`);
      }

      return data.results.map(movie => this.transformSearchResult(movie));
    } catch (error) {
      console.error('Error searching movies:', error);
      throw error;
    }
  }

  /**
   * Transform TMDB movie data to our format
   * @param {Object} movie - TMDB movie object (with credits)
   * @returns {Object} Standardized movie metadata
   */
  transformMovieData(movie) {
    // Get poster and backdrop URLs
    const posterUrl = movie.poster_path
      ? `${this.imageBaseUrl}/w500${movie.poster_path}`
      : null;

    const backdropUrl = movie.backdrop_path
      ? `${this.imageBaseUrl}/w1280${movie.backdrop_path}`
      : null;

    // Extract director from crew
    const director = movie.credits?.crew?.find(person => person.job === 'Director');

    // Get top cast (first 5)
    const cast = movie.credits?.cast?.slice(0, 5).map(person => person.name) || [];

    // Get genres
    const genres = movie.genres?.map(g => g.name) || [];

    return {
      title: movie.title,
      originalTitle: movie.original_title,
      tagline: movie.tagline || null,
      overview: movie.overview,
      releaseDate: movie.release_date,
      runtime: movie.runtime, // in minutes
      tmdbId: movie.id,
      imdbId: movie.imdb_id || null,
      posterUrl: posterUrl,
      backdropUrl: backdropUrl,
      director: director?.name || null,
      cast: cast,
      genres: genres,
      voteAverage: movie.vote_average,
      voteCount: movie.vote_count,
      popularity: movie.popularity,
      url: `https://www.themoviedb.org/movie/${movie.id}`,
      imdbUrl: movie.imdb_id ? `https://www.imdb.com/title/${movie.imdb_id}` : null
    };
  }

  /**
   * Transform search result to our format
   * @param {Object} movie - TMDB search result
   * @returns {Object} Standardized movie metadata
   */
  transformSearchResult(movie) {
    const posterUrl = movie.poster_path
      ? `${this.imageBaseUrl}/w500${movie.poster_path}`
      : null;

    return {
      title: movie.title,
      originalTitle: movie.original_title,
      overview: movie.overview,
      releaseDate: movie.release_date,
      tmdbId: movie.id,
      posterUrl: posterUrl,
      voteAverage: movie.vote_average,
      url: `https://www.themoviedb.org/movie/${movie.id}`
    };
  }

  /**
   * Transform movie metadata to pin format
   * @param {Object} movieMetadata - Movie metadata from this service
   * @param {Object} options - Additional options (notes, rating, watched date, etc.)
   * @returns {Object} Pin data object
   */
  transformToPinFormat(movieMetadata, options = {}) {
    const {
      notes = '',
      rating = null,
      watchedDate = null,
      status = 'watched' // watched, want-to-watch
    } = options;

    // Create slug from title and year
    const year = movieMetadata.releaseDate
      ? new Date(movieMetadata.releaseDate).getFullYear()
      : '';
    const slug = `movie-${movieMetadata.title}${year ? '-' + year : ''}`
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .substring(0, 100);

    // Build title
    const title = year
      ? `${movieMetadata.title} (${year})`
      : movieMetadata.title;

    // Build tags
    const tags = ['movie', status];

    if (movieMetadata.genres && movieMetadata.genres.length > 0) {
      tags.push(...movieMetadata.genres.slice(0, 3).map(g =>
        g.toLowerCase().replace(/\s+/g, '-')
      ));
    }

    if (movieMetadata.director) {
      tags.push(movieMetadata.director.toLowerCase().replace(/\s+/g, '-'));
    }

    // Build description
    let description = movieMetadata.overview;
    if (movieMetadata.director) {
      description = `Directed by ${movieMetadata.director}. ${description}`;
    }

    return {
      type: 'pin',
      title: title,
      slug: slug,
      public: 0, // Private by default
      data: {
        source_platform: 'movie',
        source_id: movieMetadata.imdbId || `tmdb:${movieMetadata.tmdbId}`,
        source_url: movieMetadata.imdbUrl || movieMetadata.url,
        thumbnail: movieMetadata.posterUrl,
        description: description,
        tags: tags,
        synced_at: new Date().toISOString(),
        // Movie-specific metadata
        movie: {
          tmdbId: movieMetadata.tmdbId,
          imdbId: movieMetadata.imdbId,
          title: movieMetadata.title,
          originalTitle: movieMetadata.originalTitle,
          tagline: movieMetadata.tagline,
          overview: movieMetadata.overview,
          releaseDate: movieMetadata.releaseDate,
          runtime: movieMetadata.runtime,
          director: movieMetadata.director,
          cast: movieMetadata.cast,
          genres: movieMetadata.genres,
          posterUrl: movieMetadata.posterUrl,
          backdropUrl: movieMetadata.backdropUrl,
          voteAverage: movieMetadata.voteAverage,
          // User-specific data
          notes: notes,
          rating: rating,
          watchedDate: watchedDate,
          status: status
        }
      }
    };
  }
}

export default MovieService;
