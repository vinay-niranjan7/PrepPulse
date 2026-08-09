// PrepPulse roadmap data.
// Structure: Goal -> Module -> Topic -> Subtopic
// Raw data below is intentionally compact (title + subtopic string list).
// buildGoals() turns it into fully id-ed, hierarchy-aware objects.

const RAW_GOALS = [
  {
    id: 'java-backend',
    label: 'Java Backend Developer',
    short: 'Java Backend',
    modules: [
      {
        id: 'core-java',
        title: 'Core Java',
        description: 'Build a rock-solid foundation in the Java language and its core mechanics.',
        topics: [
          {
            title: 'Java Fundamentals',
            subtopics: [
              'Java overview', 'JDK vs JRE vs JVM', 'Java program structure', 'main method',
              'Compilation and execution', 'Variables', 'Data types', 'Primitive types',
              'Reference types', 'Type casting', 'Operators', 'Input/output',
              'Command line arguments',
            ],
          },
          {
            title: 'Control Flow',
            subtopics: [
              'if', 'if-else', 'else-if', 'nested if', 'switch', 'for loop', 'while loop',
              'do-while loop', 'nested loops', 'break', 'continue', 'return',
            ],
          },
          {
            title: 'Arrays',
            subtopics: [
              'One-dimensional arrays', 'Two-dimensional arrays', 'Array traversal',
              'Array searching', 'Array sorting', 'Arrays class', 'Multidimensional arrays',
            ],
          },
          {
            title: 'Strings',
            subtopics: [
              'String', 'String immutability', 'String pool', 'StringBuilder', 'StringBuffer',
              'Common String methods', 'String comparison', 'String manipulation',
            ],
          },
          {
            title: 'OOP',
            subtopics: [
              'Classes', 'Objects', 'Constructors', 'this keyword', 'static', 'Encapsulation',
              'Inheritance', 'Method overriding', 'Method overloading', 'Polymorphism',
              'Abstraction', 'Abstract classes', 'Interfaces', 'Composition', 'Association',
              'Aggregation',
            ],
          },
          {
            title: 'Collections Framework',
            subtopics: [
              'Collection hierarchy', 'List', 'ArrayList', 'LinkedList', 'Set', 'HashSet',
              'LinkedHashSet', 'TreeSet', 'Map', 'HashMap', 'LinkedHashMap', 'TreeMap', 'Queue',
              'Deque', 'PriorityQueue', 'Iterator', 'Comparable', 'Comparator',
            ],
          },
          {
            title: 'Exception Handling',
            subtopics: [
              'Errors vs exceptions', 'try', 'catch', 'finally', 'throw', 'throws',
              'Checked exceptions', 'Unchecked exceptions', 'Custom exceptions',
              'Exception hierarchy',
            ],
          },
          {
            title: 'Generics',
            subtopics: [
              'Generic classes', 'Generic methods', 'Type parameters', 'Wildcards',
              'Bounded types',
            ],
          },
          {
            title: 'Java 8+',
            subtopics: [
              'Lambda expressions', 'Functional interfaces', 'Predicate', 'Consumer', 'Function',
              'Supplier', 'Stream API', 'map', 'filter', 'reduce', 'collect', 'Optional',
              'Method references',
            ],
          },
          {
            title: 'Multithreading',
            subtopics: [
              'Thread', 'Runnable', 'Callable', 'Thread lifecycle', 'Synchronization', 'Locks',
              'ExecutorService', 'Future', 'Concurrent collections', 'Race conditions',
            ],
          },
          {
            title: 'JVM & Memory Basics',
            subtopics: [
              'Stack', 'Heap', 'Garbage collection', 'Class loading', 'JIT', 'Memory leaks',
              'String pool',
            ],
          },
        ],
      },
      {
        id: 'spring-boot',
        title: 'Spring Boot',
        description: 'Ship production-grade backend services with the Spring ecosystem.',
        topics: [
          {
            title: 'Spring Fundamentals',
            subtopics: [
              'Spring overview', 'IoC', 'Dependency Injection', 'Beans', 'ApplicationContext',
              'Component scanning', '@Component', '@Service', '@Repository', '@Controller',
            ],
          },
          {
            title: 'Spring Boot Fundamentals',
            subtopics: [
              'Spring Boot overview', 'Starters', 'Auto configuration', 'application.properties',
              'application.yml', 'Profiles', 'Configuration', 'Environment variables',
            ],
          },
          {
            title: 'REST APIs',
            subtopics: [
              'HTTP basics', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'REST principles',
              '@RestController', '@RequestMapping', '@GetMapping', '@PostMapping',
              '@PutMapping', '@DeleteMapping', 'Path variables', 'Request parameters',
              'Request body', 'ResponseEntity', 'HTTP status codes',
            ],
          },
          {
            title: 'Spring MVC',
            subtopics: [
              'Controllers', 'Services', 'Repositories', 'DTOs', 'Request validation', '@Valid',
              'Global exception handling', '@ControllerAdvice', '@ExceptionHandler',
            ],
          },
          {
            title: 'Spring Data JPA',
            subtopics: [
              'JPA basics', 'Entities', '@Entity', 'Primary keys', 'Relationships', 'One-to-One',
              'One-to-Many', 'Many-to-One', 'Many-to-Many', 'Repository', 'JpaRepository',
              'Query methods', 'JPQL', 'Pagination', 'Sorting',
            ],
          },
          {
            title: 'Spring Security',
            subtopics: [
              'Authentication', 'Authorization', 'SecurityFilterChain', 'Password encoding',
              'Roles', 'Permissions', 'JWT basics', 'JWT authentication',
            ],
          },
          {
            title: 'Testing',
            subtopics: [
              'Unit testing', 'JUnit', 'Mockito', 'MockMvc', 'Integration testing',
              'Test REST APIs',
            ],
          },
        ],
      },
      {
        id: 'backend-engineering',
        title: 'Backend Engineering',
        description: 'Take services from local to production-ready and scalable.',
        topics: [
          {
            title: 'SQL & Databases',
            subtopics: [
              'Relational databases', 'Tables', 'Primary keys', 'Foreign keys', 'Joins',
              'Indexes', 'Normalization', 'Transactions', 'ACID', 'MySQL/PostgreSQL basics',
            ],
          },
          {
            title: 'API Design',
            subtopics: [
              'REST API design', 'Request/response structure', 'DTOs', 'Pagination',
              'Filtering', 'Sorting', 'API versioning', 'Error responses',
            ],
          },
          {
            title: 'Docker',
            subtopics: [
              'Containers', 'Images', 'Dockerfile', 'Docker Compose', 'Environment variables',
              'Container networking',
            ],
          },
          {
            title: 'Deployment',
            subtopics: [
              'Build process', 'Environment configuration', 'Production configuration', 'Logs',
              'Basic cloud deployment concepts',
            ],
          },
          {
            title: 'System Design Basics',
            subtopics: [
              'Scalability', 'Load balancing', 'Caching', 'Database scaling',
              'Horizontal vs vertical scaling', 'Message queues', 'High availability',
              'Basic architecture diagrams',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'dsa',
    label: 'Data Structures & Algorithms',
    short: 'DSA',
    modules: [
      {
        id: 'arrays-strings',
        title: 'Arrays & Strings',
        description: 'Master the patterns that unlock most interview warm-up questions.',
        topics: [
          {
            title: 'Arrays',
            subtopics: [
              'Traversal', 'Searching', 'Sorting', 'Prefix sum', 'Difference array',
              "Kadane's algorithm",
            ],
          },
          {
            title: 'Two Pointer',
            subtopics: [
              'Opposite direction pointers', 'Same direction pointers', 'Pair sum',
              'Remove duplicates', 'Container problems',
            ],
          },
          {
            title: 'Sliding Window',
            subtopics: [
              'Fixed window', 'Variable window', 'Maximum/minimum window',
              'Frequency counting', 'Longest substring problems',
            ],
          },
          {
            title: 'Hashing',
            subtopics: [
              'HashMap', 'HashSet', 'Frequency counting', 'Duplicate detection',
              'Two Sum pattern',
            ],
          },
          {
            title: 'Strings',
            subtopics: [
              'Character frequency', 'Anagrams', 'Palindrome', 'String manipulation',
              'Substring problems',
            ],
          },
        ],
      },
      {
        id: 'trees-graphs',
        title: 'Trees & Graphs',
        description: 'Navigate hierarchical and connected data with confidence.',
        topics: [
          {
            title: 'Binary Trees',
            subtopics: [
              'Tree terminology', 'Preorder', 'Inorder', 'Postorder', 'Level order', 'Height',
              'Depth', 'Balanced trees',
            ],
          },
          {
            title: 'Binary Search Tree',
            subtopics: [
              'BST properties', 'Search', 'Insert', 'Delete', 'Minimum/maximum',
              'Inorder successor',
            ],
          },
          {
            title: 'BFS',
            subtopics: [
              'Queue', 'Level order traversal', 'Shortest path in unweighted graph', 'Grid BFS',
            ],
          },
          {
            title: 'DFS',
            subtopics: [
              'Recursive DFS', 'Iterative DFS', 'Connected components', 'Grid DFS',
            ],
          },
          {
            title: 'Graphs',
            subtopics: [
              'Graph representation', 'Adjacency matrix', 'Adjacency list', 'Directed graphs',
              'Undirected graphs', 'Weighted graphs', 'Cycle detection', 'Topological sorting',
            ],
          },
          {
            title: 'Shortest Path',
            subtopics: [
              'BFS shortest path', 'Dijkstra', 'Bellman-Ford basics', 'Floyd-Warshall basics',
            ],
          },
        ],
      },
      {
        id: 'dynamic-programming',
        title: 'Dynamic Programming & Advanced DSA',
        description: 'Break hard problems into overlapping subproblems and optimize.',
        topics: [
          {
            title: 'Recursion',
            subtopics: [
              'Base case', 'Recursive case', 'Call stack', 'Backtracking basics',
            ],
          },
          {
            title: 'Backtracking',
            subtopics: [
              'Subsets', 'Permutations', 'Combinations', 'N-Queens', 'Maze problems',
            ],
          },
          {
            title: 'Dynamic Programming Basics',
            subtopics: [
              'Overlapping subproblems', 'Optimal substructure', 'Memoization', 'Tabulation',
            ],
          },
          {
            title: 'Classic DP',
            subtopics: [
              'Fibonacci', 'Climbing stairs', '0/1 Knapsack', 'Coin change',
              'Longest common subsequence', 'Longest increasing subsequence', 'Grid DP',
            ],
          },
          {
            title: 'Greedy',
            subtopics: [
              'Greedy strategy', 'Activity selection', 'Interval problems',
              'Fractional knapsack', 'Scheduling',
            ],
          },
        ],
      },
    ],
  },
];

function slugify(str) {
  return String(str)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// De-dupe ids within a scope by suffixing -2, -3, ... on collision.
function uniqueId(base, seen) {
  let id = base;
  let n = 2;
  while (seen.has(id)) {
    id = `${base}-${n}`;
    n += 1;
  }
  seen.add(id);
  return id;
}

function buildGoals(rawGoals) {
  return rawGoals.map((goal) => ({
    ...goal,
    modules: goal.modules.map((module) => {
      const topicSeen = new Set();
      const topics = module.topics.map((topic) => {
        const topicId = uniqueId(slugify(topic.title), topicSeen);
        const subtopicSeen = new Set();
        const subtopics = topic.subtopics.map((title) => {
          const subtopicId = uniqueId(slugify(title), subtopicSeen);
          return {
            id: subtopicId,
            title,
            key: `${module.id}::${topicId}::${subtopicId}`,
          };
        });
        return { id: topicId, title: topic.title, subtopics };
      });
      return { id: module.id, title: module.title, description: module.description, topics };
    }),
  }));
}

export const GOALS = buildGoals(RAW_GOALS);

export function getGoal(goalId, customGoals = []) {
  return [...GOALS, ...customGoals].find((g) => g.id === goalId) ?? GOALS[0];
}

export function normalizeCustomGoal(rawGoal) {
  const source = rawGoal || {};
  const base = slugify(source.id || source.label || source.title || 'custom-roadmap') || 'custom-roadmap';
  const goalId = `custom-${base}-${Date.now().toString(36)}`;
  const moduleSeen = new Set();

  const modules = Array.isArray(source.modules) ? source.modules : [];
  return {
    id: goalId,
    label: String(source.label || source.title || 'Custom Roadmap').trim(),
    short: String(source.short || source.label || source.title || 'Custom').trim().slice(0, 22),
    description: String(source.description || 'AI-generated roadmap from your syllabus.').trim(),
    custom: true,
    modules: modules.map((rawModule, moduleIndex) => {
      const moduleId = uniqueId(slugify(rawModule.title || `module-${moduleIndex + 1}`) || `module-${moduleIndex + 1}`, moduleSeen);
      const topicSeen = new Set();
      const topics = Array.isArray(rawModule.topics) ? rawModule.topics : [];
      return {
        id: moduleId,
        title: String(rawModule.title || `Module ${moduleIndex + 1}`).trim(),
        description: String(rawModule.description || 'Generated from your syllabus.').trim(),
        topics: topics.map((rawTopic, topicIndex) => {
          const topicId = uniqueId(slugify(rawTopic.title || `topic-${topicIndex + 1}`) || `topic-${topicIndex + 1}`, topicSeen);
          const subtopicSeen = new Set();
          const rawSubtopics = Array.isArray(rawTopic.subtopics) ? rawTopic.subtopics : [];
          const subtopics = rawSubtopics
            .map((title) => String(title || '').trim())
            .filter(Boolean)
            .map((title) => {
              const subtopicId = uniqueId(slugify(title) || 'subtopic', subtopicSeen);
              return { id: subtopicId, title, key: `${moduleId}::${topicId}::${subtopicId}` };
            });
          return { id: topicId, title: String(rawTopic.title || `Topic ${topicIndex + 1}`).trim(), subtopics };
        }),
      };
    }).filter((module) => module.topics.length > 0),
  };
}

export function findModule(goalId, moduleId) {
  return getGoal(goalId).modules.find((m) => m.id === moduleId) ?? null;
}

export function findTopic(module, topicId) {
  return module?.topics.find((t) => t.id === topicId) ?? null;
}

// All subtopic progress keys for a goal (used for overall progress %).
export function getAllSubtopicKeys(goalId, customGoals = []) {
  return getGoal(goalId, customGoals).modules.flatMap((m) =>
    m.topics.flatMap((t) => t.subtopics.map((s) => s.key)),
  );
}

export function getModuleSubtopicKeys(module) {
  return module.topics.flatMap((t) => t.subtopics.map((s) => s.key));
}

export function getTopicSubtopicKeys(topic) {
  return topic.subtopics.map((s) => s.key);
}

// Backward-compat helper: earlier versions of the app tracked flat
// "milestones" per module. Keeping the name mapped to subtopic keys keeps
// any external references working the same way.
export function getAllMilestoneIds(goalId) {
  return getAllSubtopicKeys(goalId);
}
