# Getting Started Checklist

**Purpose**: Step-by-step guide to begin system implementation  
**Audience**: Developers ready to start coding  
**Status**: Action Items

---

## ✅ Phase 0: Understanding (Complete)

- [x] Read FOUNDATION-SUMMARY.md
- [x] Understand Spec 010 is the foundation
- [x] Review dependency graph
- [x] Recognize need for holistic system view

**Result**: You now understand the system architecture! 🎉

---

## 📋 Phase 1: Review & Approve (Do This Now)

### Step 1: Read the Foundation Documents

- [ ] Read [SYSTEM-ARCHITECTURE.md](./SYSTEM-ARCHITECTURE.md) (30 min)
  - Focus on: Dependency Graph, Conflict Resolution, Architectural Patterns
  - Note any questions or concerns

- [ ] Review [DATABASE-SCHEMA.md](./DATABASE-SCHEMA.md) (20 min)
  - Focus on: Items table structure, JSON data formats, Query patterns
  - Verify schema makes sense for your use cases

- [ ] Scan [IMPLEMENTATION-ROADMAP.md](./IMPLEMENTATION-ROADMAP.md) (15 min)
  - Focus on: Timeline, Milestones, Risk management
  - Check if timeline is realistic

- [ ] Look at [VISUAL-ARCHITECTURE.md](./VISUAL-ARCHITECTURE.md) (10 min)
  - Focus on: Diagrams showing data flow and dependencies
  - Visual confirmation of understanding

**Time Required**: ~75 minutes

---

### Step 2: Resolve Open Questions

Review and decide on these architectural decisions:

- [ ] **Q1: Can pins be marked public?**
  - [ ] Option A: Pins always private (strict)
  - [x] Option B: Pins can be public (flexible)
  - **Recommendation**: Option B
  - **Decision**: Option B

- [ ] **Q2: Does collection visibility affect item visibility?**
  - [ ] Option A: Yes (inherited)
  - [ x] Option B: No (independent)
  - **Recommendation**: Option B
  - **Decision**: Option B

- [ ] **Q3: Should export include binary media?**
  - [ X] Option A: URLs only (small exports)
  - [ ] Option B: Include binaries (full backup)
  - **Recommendation**: Option A
  - **Decision**: Option A

**Record Decisions**: Update SYSTEM-ARCHITECTURE.md with final decisions

---

### Step 3: Update Spec 001 Tasks

The original Spec 001 tasks assumed it was foundational. Update them:

- [ ] Remove items table creation (belongs to Spec 010)
- [ ] Remove collections table creation (belongs to Spec 007)
- [ ] Add dependencies: "Requires Spec 010 and 007 complete"
- [ ] Focus tasks on spatial canvas features only
- [ ] Update task numbers to reflect new order

**File to Update**: `specs/001-idea-space-explorer/tasks.md`

---

## 🛠️ Phase 2: Environment Setup (Week 1)

### Day 1: Repository Structure

- [ ] Create directory structure:
  ```bash
  mkdir -p data migrations scripts tests/{unit,e2e}
  touch data/.gitkeep migrations/.gitkeep
  ```

- [ ] Update `.gitignore`:
  ```
  # Database
  data/*.db
  data/*.db-*
  
  # Migrations (keep .gitkeep)
  !migrations/.gitkeep
  
  # Environment
  .env
  .env.local
  ```

- [ ] Create `data/mattfisher.db` (empty database):
  ```bash
  touch data/mattfisher.db
  ```

**Checkpoint**: Directory structure matches IMPLEMENTATION-ROADMAP.md

---

### Day 2: Dependencies

- [ ] Install core dependencies:
  ```bash
  npm install better-sqlite3 vitepress vue@3
  ```

- [ ] Install dev dependencies:
  ```bash
  npm install -D vitest @playwright/test @vue/test-utils
  ```

- [ ] Verify installations:
  ```bash
  npm list better-sqlite3 vitepress vue
  ```

**Checkpoint**: `package.json` updated with correct versions

---

### Day 3: Migration System

- [ ] Create migration runner: `migrations/run.js`
  ```javascript
  import Database from 'better-sqlite3';
  import fs from 'fs';
  import path from 'path';
  
  export function runMigrations(dbPath = 'data/mattfisher.db') {
    const db = new Database(dbPath);
    const migrationsDir = path.resolve('migrations');
    
    // Get all .js files except run.js
    const files = fs.readdirSync(migrationsDir)
      .filter(f => f.endsWith('.js') && f !== 'run.js')
      .sort();
    
    console.log(`Running ${files.length} migrations...`);
    
    for (const file of files) {
      const migration = await import(path.join(migrationsDir, file));
      console.log(`  Running ${file}...`);
      migration.up(db);
      console.log(`  ✓ ${file} complete`);
    }
    
    db.close();
    console.log('All migrations complete!');
  }
  
  if (import.meta.url === `file://${process.argv[1]}`) {
    runMigrations();
  }
  ```

- [ ] Add npm scripts to `package.json`:
  ```json
  {
    "scripts": {
      "migrate:up": "node migrations/run.js",
      "db:reset": "rm -f data/mattfisher.db && npm run migrate:up"
    }
  }
  ```

- [ ] Test migration runner (should run without errors):
  ```bash
  npm run migrate:up
  ```

**Checkpoint**: Migration system works (no errors even with empty migrations/)

---

### Day 4: Environment Detection

- [ ] Create `docs/.vitepress/utils/env.js`:
  ```javascript
  /**
   * Detect if running in Create mode (dev) vs Show mode (build)
   */
  export function isCreateMode() {
    return import.meta.env.DEV || process.env.NODE_ENV === 'development';
  }
  
  /**
   * Detect if running in Show mode (production build)
   */
  export function isShowMode() {
    return !isCreateMode();
  }
  ```

- [ ] Test environment detection:
  ```bash
  npm run dev    # Should detect Create mode
  npm run build  # Should detect Show mode
  ```

**Checkpoint**: Environment detection utility works in both modes

---

### Day 5: Test Framework

- [ ] Create `vitest.config.js`:
  ```javascript
  import { defineConfig } from 'vitest/config';
  import vue from '@vitejs/plugin-vue';
  
  export default defineConfig({
    plugins: [vue()],
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['./tests/setup.js']
    }
  });
  ```

- [ ] Create `playwright.config.js`:
  ```javascript
  import { defineConfig } from '@playwright/test';
  
  export default defineConfig({
    testDir: './tests/e2e',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: process.env.CI ? 1 : undefined,
    reporter: 'html',
    use: {
      baseURL: 'http://localhost:5173',
      trace: 'on-first-retry',
    },
    webServer: {
      command: 'npm run dev',
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
    },
  });
  ```

- [ ] Create sample test: `tests/unit/example.test.js`:
  ```javascript
  import { describe, it, expect } from 'vitest';
  
  describe('Setup Verification', () => {
    it('Vitest is working', () => {
      expect(true).toBe(true);
    });
  });
  ```

- [ ] Run tests:
  ```bash
  npm test
  ```

**Checkpoint**: Test framework runs successfully

---

### Day 6: Seed Data Script

- [ ] Create `scripts/seed.js`:
  ```javascript
  import Database from 'better-sqlite3';
  
  const db = new Database('data/mattfisher.db');
  
  console.log('Seeding database with sample data...');
  
  // Sample items (will be added after migrations)
  const sampleItems = [
    {
      type: 'video',
      title: 'Sample Video',
      data: JSON.stringify({
        vimeo_id: '123456',
        duration: 180,
        tags: ['sample', 'video'],
        description: 'A sample video item'
      }),
      public: 1
    },
    // Add more samples...
  ];
  
  // Insert samples (after migrations exist)
  // const insertItem = db.prepare(`
  //   INSERT INTO items (type, title, data, public)
  //   VALUES (?, ?, ?, ?)
  // `);
  
  // sampleItems.forEach(item => {
  //   insertItem.run(item.type, item.title, item.data, item.public);
  // });
  
  console.log('Seed data complete!');
  db.close();
  ```

- [ ] Add npm script:
  ```json
  {
    "scripts": {
      "db:seed": "node scripts/seed.js"
    }
  }
  ```

**Checkpoint**: Seed script exists (will work after migrations)

---

### Day 7: Documentation & Review

- [ ] Create `README.md` in repository root (if not exists):
  ```markdown
  # mattfisher.io
  
  Personal creative portfolio and research tool.
  
  ## Quick Start
  
  1. Install dependencies: `npm install`
  2. Run migrations: `npm run migrate:up`
  3. Start dev server: `npm run dev`
  4. Run tests: `npm test`
  
  ## Architecture
  
  See [FOUNDATION-SUMMARY.md](./FOUNDATION-SUMMARY.md) for system overview.
  
  ## Development
  
  - **Create Mode**: `npm run dev` (localhost:5173)
  - **Show Mode**: `npm run build` then `npm run preview`
  
  ## Implementation Order
  
  1. Spec 010 - Multi-Type Creative Work
  2. Spec 007 - Collection Visibility Model
  3. Spec 001 - Idea-Space Explorer
  4. See IMPLEMENTATION-ROADMAP.md for full plan
  ```

- [ ] Review Phase 0 checklist:
  - [ ] Directory structure created ✓
  - [ ] Dependencies installed ✓
  - [ ] Migration system working ✓
  - [ ] Environment detection working ✓
  - [ ] Test framework configured ✓
  - [ ] Seed data script created ✓
  - [ ] Documentation updated ✓

**Checkpoint**: Phase 0 complete! Ready for Spec 010 implementation.

---

## 🚀 Phase 3: Begin Implementation (Week 2+)

### Week 2-3: Spec 010 Implementation

- [ ] Create migration `001-create-items-table.js` (see DATABASE-SCHEMA.md)
- [ ] Run migration: `npm run migrate:up`
- [ ] Verify table created: `sqlite3 data/mattfisher.db ".schema items"`
- [ ] Follow Spec 010 tasks (to be created)

**See IMPLEMENTATION-ROADMAP.md for detailed week-by-week tasks**

---

## 📝 Notes & Questions

**Track Issues Here**:
- [ ] Question 1: _______________
- [ ] Question 2: _______________
- [ ] Blocker 1: _______________

**Team Decisions**:
- Open Question Q1: _______________
- Open Question Q2: _______________
- Open Question Q3: _______________

---

## 🎯 Success Criteria

### Phase 0 Complete When:
- [x] All foundation documents read and understood
- [ ] Open questions resolved and documented
- [ ] Repository structure matches spec
- [ ] Migration system functional
- [ ] Test framework working
- [ ] Ready to begin Spec 010

### Phase 1 Complete When:
- [ ] Spec 010 tasks generated
- [ ] Items table created with all 8 types
- [ ] Can create items in Create mode
- [ ] Can view items in Show mode
- [ ] Public/private filtering works

---

## 📞 Help & Resources

**If Stuck**:
1. Re-read relevant section in SYSTEM-ARCHITECTURE.md
2. Check DATABASE-SCHEMA.md for schema details
3. Review VISUAL-ARCHITECTURE.md for diagrams
4. Look at similar patterns in IMPLEMENTATION-ROADMAP.md
5. Ask team for clarification

**Key Resources**:
- System overview: FOUNDATION-SUMMARY.md
- Technical details: SYSTEM-ARCHITECTURE.md
- Database reference: DATABASE-SCHEMA.md
- Visual diagrams: VISUAL-ARCHITECTURE.md
- Implementation plan: IMPLEMENTATION-ROADMAP.md

---

## 🎉 Next Steps After Phase 0

1. **Generate Spec 010 tasks** using `/speckit.tasks` command
2. **Create first migration** (items table)
3. **Implement type registry** (validation for 8 types)
4. **Build CRUD services** (createItem, updateItem, etc.)
5. **Create Vue components** (type-specific viewers)

**Estimated Time to Working MVP**: 4-5 weeks from Phase 0 completion

---

**Document Version**: 1.0.0  
**Last Updated**: 2025-10-26  
**Status**: Ready for Phase 0 execution
