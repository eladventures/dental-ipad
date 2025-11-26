# SuperClaude Commands Cheatsheet 🚀

## Quick Reference Card

| Command | Purpose | Auto-Activates | Best For |
|---------|---------|-----------------|----------|
| `/sc:analyze` | Smart code analysis | Security/performance experts | Finding issues, understanding codebases |
| `/sc:implement` | Feature implementation | Domain-specific experts | Creating features, components, APIs |
| `/sc:build` | Project building | Frontend/backend specialists | Compilation, bundling, deployment |
| `/sc:improve` | Code enhancement | Quality experts | Refactoring, optimization, cleanup |
| `/sc:troubleshoot` | Problem investigation | Debug specialists | Debugging, issue investigation |
| `/sc:test` | Smart testing | QA experts | Running tests, coverage analysis |
| `/sc:cleanup` | Technical debt reduction | Refactoring experts | Dead code removal, organization |
| `/sc:document` | Documentation creation | Writing specialists | README files, API docs, guides |
| `/sc:design` | System design | Architecture experts | Planning, API design, architecture |
| `/sc:explain` | Learning assistant | Teaching specialists | Understanding concepts, code |
| `/sc:git` | Enhanced git workflows | DevOps specialists | Smart commits, branch management |
| `/sc:estimate` | Project estimation | Planning experts | Time/effort planning, complexity |
| `/sc:task` | Project management | Planning system | Long-term features, tracking |
| `/sc:spawn` | Complex workflows | Orchestration system | Multi-step operations, automation |
| `/sc:load` | Context understanding | Analysis experts | Project analysis, onboarding |
| `/sc:index` | Command navigation | Help system | Finding the right command |

---

## Essential Commands (Start Here) ⭐

```bash
# Get help and see what's available
/sc:help

# Analyze your code (most versatile)
/sc:analyze src/
/sc:analyze auth.js --focus security
/sc:analyze slow-api/ --focus performance

# Create new features and components  
/sc:implement user-auth --type feature
/sc:implement LoginForm --type component --framework react
/sc:implement user-api --type api

# Build and compile projects
/sc:build
/sc:build --type prod --optimize
/sc:build react-app/ --clean

# Improve existing code safely
/sc:improve messy-code.js --preview
/sc:improve legacy-system/ --safe-mode
/sc:improve src/ --focus quality --safe-mode
```

---

## Development Workflow Commands 🔨

### **Analysis & Investigation**
```bash
/sc:analyze codebase/                    # General analysis
/sc:analyze --focus security auth/       # Security-focused
/sc:analyze --focus performance api/     # Performance analysis
/sc:analyze --focus architecture sys/    # Architecture review
/sc:troubleshoot "login fails randomly"  # Debug investigation
/sc:explain complex-algorithm.js         # Understand code
```

### **Building & Implementation**
```bash
/sc:implement payment-system             # Create new feature
/sc:implement --type component Modal     # UI component
/sc:implement --type api user-mgmt       # API endpoints
/sc:build                               # Standard build
/sc:build --type prod --optimize        # Production build
/sc:design user-dashboard --type system # System design
```

### **Quality & Improvement**
```bash
/sc:improve old-code/ --safe-mode        # Safe refactoring
/sc:improve --focus performance slow/    # Performance optimization
/sc:cleanup src/ --dead-code --safe      # Remove unused code
/sc:test                                # Run tests
/sc:test --coverage --type unit         # Unit tests with coverage
```

---

## Essential Flags Cheatsheet 🏁

### **Safety First (Always Use These)**
```bash
--safe-mode          # Conservative changes only
--preview           # Show what would change first
--validate          # Check before applying changes
--help              # Show command options
```

### **Analysis Depth**
```bash
--think             # Deeper analysis (~4K tokens)
--think-hard        # Deep architectural analysis (~10K tokens)  
--ultrathink        # Maximum depth (~32K tokens)
```

### **Focus Areas**
```bash
--focus security            # Security issues
--focus performance        # Performance bottlenecks
--focus quality           # Code quality
--focus architecture      # System design
--focus accessibility     # UI accessibility
```

### **Performance & Efficiency**
```bash
--uc                # Ultra-compressed output (faster)
--no-mcp           # Disable external servers (faster)
--delegate auto    # Parallel processing (large projects)
--answer-only      # Quick response, no workflow
```

### **Expert Control**
```bash
--persona-security        # Security expert
--persona-frontend       # UI/UX expert  
--persona-backend        # API/database expert
--persona-performance    # Optimization expert
--persona-architect      # System design expert
```

---

## Common Flag Combinations 🔗

### **Safe Improvement Workflow**
```bash
/sc:improve code/ --preview              # See changes first
/sc:improve code/ --safe-mode --validate # Apply safely
/sc:test code/ --coverage               # Validate works
```

### **Deep Security Analysis**
```bash
/sc:analyze auth/ --focus security --think --validate
```

### **Performance Optimization**
```bash
/sc:analyze slow-app/ --focus performance --persona-performance
/sc:improve slow-app/ --focus performance --safe-mode
/sc:test slow-app/ --focus performance
```

### **Large Project Efficiency**
```bash
/sc:analyze huge-project/ --delegate auto --uc --scope module
```

### **Learning & Understanding**
```bash
/sc:explain complex-topic --persona-mentor --verbose
```

---

## Problem-Solving Quick Commands 🚨

| Problem | Quick Command |
|---------|---------------|
| "My code is slow" | `/sc:analyze --focus performance` |
| "Something's broken" | `/sc:troubleshoot "describe issue"` |
| "Need to design a system" | `/sc:design new-system --type architecture` |
| "Code is messy" | `/sc:improve messy-code/ --safe-mode` |
| "Is this secure?" | `/sc:analyze --focus security` |
| "Need better tests" | `/sc:test --coverage` |
| "Don't understand this" | `/sc:explain complex-code.js` |
| "Need documentation" | `/sc:document feature/ --type guide` |

---

## Advanced Operations 🚀

### **Large Codebase Management**
```bash
# Efficient analysis of big projects
/sc:analyze monorepo/ --delegate auto --uc --focus architecture

# Systematic improvements  
/sc:improve legacy-system/ --wave-mode auto --safe-mode

# Parallel processing
/sc:analyze enterprise-app/ --delegate folders --concurrency 3
```

### **Complex Workflows**
```bash
# Multi-step operations
/sc:spawn deploy-pipeline --parallel

# Long-term project management  
/sc:task create "implement user dashboard" --priority high
/sc:task status

# Iterative improvement
/sc:improve messy-code/ --loop --iterations 3 --safe-mode
```

### **Quality Assurance**
```bash
# Comprehensive quality review
/sc:analyze codebase/ --focus quality --persona-qa --validate

# Security audit
/sc:analyze system/ --focus security --persona-security --ultrathink

# Performance audit
/sc:analyze app/ --focus performance --persona-performance --play
```

---

## Quick Start Workflow 🎯

```bash
# 1. Start here
/sc:help

# 2. Understand your project
/sc:load --summary
/sc:analyze src/ --focus quality

# 3. Make improvements
/sc:improve src/ --preview
/sc:improve src/ --safe-mode

# 4. Test changes
/sc:test --coverage

# 5. Document what you built
/sc:document feature/ --type guide
```

---

## Tips for Success 💡

### **Start Simple**
- Begin with basic commands like `/sc:analyze` and `/sc:build`
- Let auto-activation choose tools for you
- Add flags only when you need specific behavior

### **Safety First**
- Always use `--preview` before applying changes
- Use `--safe-mode` for important code
- Validate with testing after improvements

### **Progressive Enhancement**
```bash
/sc:command basic-args                    # Start simple
/sc:command basic-args --think            # Add depth
/sc:command basic-args --think --c7       # Add documentation
/sc:command basic-args --think --c7 --seq # Full analysis
```

### **Common Patterns**
- Analysis → Preview → Apply → Test → Document
- Use `--delegate auto` for large projects
- Use `--uc` when operations get slow
- Use `--persona-X` for different perspectives

---

## Command Categories

### **Core Development**
- `/sc:implement` - Create features/components
- `/sc:build` - Compile and bundle
- `/sc:test` - Run tests and coverage

### **Analysis & Understanding**
- `/sc:analyze` - Code analysis
- `/sc:troubleshoot` - Debug issues
- `/sc:explain` - Learn concepts
- `/sc:load` - Project context

### **Quality & Improvement**
- `/sc:improve` - Refactor code
- `/sc:cleanup` - Remove debt
- `/sc:design` - Plan architecture

### **Utilities**
- `/sc:document` - Create docs
- `/sc:git` - Enhanced git
- `/sc:estimate` - Time planning
- `/sc:task` - Project management
- `/sc:spawn` - Complex workflows
- `/sc:index` - Find commands

---

## Remember 🧠

- **Auto-activation usually works great** - trust it first
- **You can ignore most flags** - SuperClaude picks good defaults
- **Start with `/sc:analyze`** - it's the most versatile command
- **Use `--help` on any command** to see specific options
- **Safety flags prevent problems** - `--safe-mode`, `--preview`, `--validate`

**Most important**: Just start with `/sc:analyze your-code/` and see what happens! 🚀

---

## Installation Quick Reference

```bash
# Install SuperClaude
pip install SuperClaude
python3 SuperClaude install --quick

# Verify installation
/sc:help
```

For detailed installation instructions, see the [Installation Guide](https://github.com/NomenAK/SuperClaude/blob/master/Docs/installation-guide.md).

---

*SuperClaude v3.0 - Enhanced development framework for Claude Code*