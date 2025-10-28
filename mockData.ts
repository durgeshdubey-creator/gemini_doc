import { User, Document, AccessLevel } from './types';

const user1Id = 'user-alex-johnson';
const user2Id = 'user-maria-garcia';
const user3Id = 'user-chen-wei';

export const MOCK_USERS: User[] = [
  {
    id: user1Id,
    name: 'Alex Johnson',
    email: 'alex@example.com',
    avatar: `https://i.pravatar.cc/150?u=${user1Id}`,
    isAdmin: true,
    passwordHash: 'password123',
    needsPasswordChange: false,
  },
  {
    id: user2Id,
    name: 'Maria Garcia',
    email: 'maria@example.com',
    avatar: `https://i.pravatar.cc/150?u=${user2Id}`,
    isAdmin: false,
    passwordHash: 'password123',
    needsPasswordChange: false,
  },
  {
    id: user3Id,
    name: 'Chen Wei',
    email: 'chen@example.com',
    avatar: `https://i.pravatar.cc/150?u=${user3Id}`,
    isAdmin: false,
    passwordHash: 'password123',
    needsPasswordChange: true,
  },
];

export const MOCK_DOCUMENTS: Document[] = [
  {
    id: 'doc-project-phoenix',
    title: 'Project Phoenix Q3 Roadmap',
    content: '# Project Phoenix\n\n## Q3 Goals\n\n- Launch beta version\n- Onboard 100 new users\n- Gather feedback and iterate',
    ownerId: user1Id,
    accessControlList: [
      { userId: user2Id, level: AccessLevel.EDITOR },
      { userId: user3Id, level: AccessLevel.VIEWER },
    ],
    versions: [
      {
        content: '# Project Phoenix\n\n## Q3 Goals\n\n- Launch beta version\n- Onboard 50 new users',
        savedAt: Date.now() - 2 * 24 * 60 * 60 * 1000, // 2 days ago
        author: 'Alex Johnson',
      },
    ],
    files: [],
  },
  {
    id: 'doc-marketing-campaign',
    title: 'Marketing Campaign Ideas',
    content: '# Marketing Brainstorm\n\n- Social media push for beta launch\n- Blog post announcing new features\n- Reach out to industry influencers',
    ownerId: user2Id,
    accessControlList: [
      { userId: user1Id, level: AccessLevel.EDITOR },
    ],
    versions: [],
    files: [],
  },
];
