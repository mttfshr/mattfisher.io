/**
 * GitHub Service
 * Fetches starred repositories from GitHub
 *
 * API: https://docs.github.com/en/rest/activity/starring
 * Spec: 002-social-bookmark-sync (extension)
 */

import 'dotenv/config';

class GitHubService {
  constructor() {
    this.accessToken = process.env.GITHUB_ACCESS_TOKEN;

    if (!this.accessToken) {
      throw new Error('GITHUB_ACCESS_TOKEN not found in .env file');
    }
  }

  /**
   * Get starred repositories
   * @param {number} maxResults - Maximum number of repos to fetch (default: 100)
   * @returns {Promise<Array>} Array of starred repo objects
   */
  async getStarredRepos(maxResults = 100) {
    const perPage = Math.min(maxResults, 100); // GitHub API max is 100 per page
    const url = `https://api.github.com/user/starred?per_page=${perPage}&sort=created&direction=desc`;

    try {
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Accept': 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28'
        }
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`GitHub API error: ${response.status} ${error}`);
      }

      const repos = await response.json();
      return repos;
    } catch (error) {
      console.error('Error fetching starred repos:', error);
      throw error;
    }
  }

  /**
   * Transform GitHub repo to pin format
   * @param {Object} repo - GitHub repo object
   * @returns {Object} Pin data object
   */
  transformToPinFormat(repo) {
    // Create slug from repo name
    const slug = `github-${repo.owner.login}-${repo.name}`
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-');

    // Build tags from repo metadata
    const tags = ['github'];

    if (repo.language) {
      tags.push(repo.language.toLowerCase());
    }

    if (repo.topics && repo.topics.length > 0) {
      tags.push(...repo.topics);
    }

    // Pin data structure
    return {
      type: 'pin',
      title: `${repo.owner.login}/${repo.name}`,
      slug: slug,
      public: 0, // Private by default
      data: {
        source_platform: 'github',
        source_id: repo.id.toString(),
        source_url: repo.html_url,
        thumbnail: repo.owner.avatar_url,
        description: repo.description || '',
        tags: tags,
        synced_at: new Date().toISOString(),
        // GitHub-specific metadata
        stars: repo.stargazers_count,
        language: repo.language,
        topics: repo.topics || [],
        owner: repo.owner.login,
        repo_name: repo.name,
        created_at: repo.created_at,
        updated_at: repo.updated_at,
        homepage: repo.homepage
      }
    };
  }
}

export default GitHubService;
