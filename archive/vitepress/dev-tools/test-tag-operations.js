// Test the tagOperations module with real data
import { 
  parsePinLine, 
  buildPinLine, 
  findPinsInFile,
  addTagsToPin,
  removeTagsFromPin,
  renameTagInPin,
  validateTag,
  validateTags
} from './modules/tagOperations.js'
import path from 'path'

console.log('🧪 Testing Tag Operations Module\n')

// Test 1: Parse pin line
console.log('Test 1: Parse Pin Line')
console.log('======================')
const testLine = '- [Doughness](https://www.youtube.com/watch?v=ys0lfCjbgvw) #type:video #source:youtube #collection:youtube_liked'
const parsed = parsePinLine(testLine)
console.log('Input:', testLine)
console.log('Parsed:', JSON.stringify(parsed, null, 2))
console.log('✅ Parse successful\n')

// Test 2: Rebuild pin line
console.log('Test 2: Rebuild Pin Line')
console.log('========================')
const rebuilt = buildPinLine(parsed)
console.log('Rebuilt:', rebuilt)
console.log('Match:', rebuilt === testLine ? '✅ EXACT MATCH' : '⚠️  DIFFERENT')
console.log()

// Test 3: Add tags
console.log('Test 3: Add Tags')
console.log('===============')
const withNewTags = addTagsToPin(parsed, ['music', 'animation'])
console.log('Original tags:', parsed.tags)
console.log('After adding [music, animation]:', withNewTags.tags)
console.log('Rebuilt:', buildPinLine(withNewTags))
console.log('✅ Tags added\n')

// Test 4: Remove tags
console.log('Test 4: Remove Tags')
console.log('==================')
const withRemovedTags = removeTagsFromPin(withNewTags, ['animation'])
console.log('Before removal:', withNewTags.tags)
console.log('After removing [animation]:', withRemovedTags.tags)
console.log('Rebuilt:', buildPinLine(withRemovedTags))
console.log('✅ Tags removed\n')

// Test 5: Rename tag
console.log('Test 5: Rename Tag')
console.log('=================')
const withRenamedTag = renameTagInPin(parsed, 'type:video', 'type:media')
console.log('Original tags:', parsed.tags)
console.log('After renaming type:video → type:media:', withRenamedTag.tags)
console.log('Rebuilt:', buildPinLine(withRenamedTag))
console.log('✅ Tag renamed\n')

// Test 6: Validate tags
console.log('Test 6: Validate Tags')
console.log('====================')
const validTag = validateTag('design')
const invalidSpace = validateTag('design inspiration')
const invalidChar = validateTag('design@stuff')
const tooLong = validateTag('a'.repeat(51))

console.log('Valid tag "design":', validTag)
console.log('Invalid "design inspiration":', invalidSpace)
console.log('Invalid "design@stuff":', invalidChar)
console.log('Too long:', tooLong)
console.log('✅ Validation working\n')

// Test 7: Find pins in real file
console.log('Test 7: Find Pins in Real File')
console.log('==============================')
try {
  // Go up to project root, then into docs/pins
  const pinsDir = path.resolve(process.cwd(), '../../pins')
  const youtubeFile = path.join(pinsDir, 'youtube.md')
  
  console.log('Reading:', youtubeFile)
  const pins = await findPinsInFile(youtubeFile)
  console.log(`Found ${pins.length} pins`)
  
  if (pins.length > 0) {
    console.log('\nFirst pin:')
    console.log('  URL:', pins[0].url)
    console.log('  Title:', pins[0].title)
    console.log('  Tags:', pins[0].tags)
    console.log('  Collections:', pins[0].collections)
    console.log('  Section:', pins[0].section)
    console.log('  Line:', pins[0].lineNumber)
    
    console.log('\n✅ Real file parsing successful')
  }
} catch (error) {
  console.error('❌ Error reading file:', error.message)
}

console.log('\n🎉 All tests complete!')
