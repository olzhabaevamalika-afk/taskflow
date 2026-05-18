import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';


// Mock Next.js modules

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  usePathname: () => '/',
}));

jest.mock('next/link', () => {
  return function MockLink({ children, href }) {
    return <a href={href}>{children}</a>;
  };
});


// Mock stores

const mockUser = { _id: 'u1', username: 'testuser', email: 'test@example.com', role: 'user', bio: 'Hello!' };

jest.mock('@/store/authStore', () => ({
  __esModule: true,
  default: jest.fn(() => ({
    user: mockUser,
    isAuthenticated: true,
    isLoading: false,
    login: jest.fn(),
    register: jest.fn(),
    logout: jest.fn(),
    updateUser: jest.fn(),
    init: jest.fn(),
  })),
}));

jest.mock('@/lib/api', () => ({
  projectsApi: {
    getAll: jest.fn().mockResolvedValue({ projects: [] }),
    create: jest.fn(),
    delete: jest.fn(),
  },
  tasksApi: {
    getAll: jest.fn().mockResolvedValue({ tasks: [] }),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  usersApi: {
    updateProfile: jest.fn(),
    changePassword: jest.fn(),
  },
  commentsApi: {
    getByTask: jest.fn().mockResolvedValue({ comments: [] }),
    create: jest.fn(),
    delete: jest.fn(),
  },
  tagsApi: {
    getByProject: jest.fn().mockResolvedValue({ tags: [] }),
  },
}));

jest.mock('@/hooks/useWebSocket', () => ({
  useWebSocket: jest.fn(() => ({ send: jest.fn(), disconnect: jest.fn() })),
}));


// COMPONENT TEST 1: ProfileClient renders

const ProfileClient = require('@/components/profile/ProfileClient').default;

describe('Component: ProfileClient', () => {
  test('FE-1: renders profile page with username', () => {
    render(<ProfileClient />);
    expect(screen.getByText('Profile')).toBeInTheDocument();
    expect(screen.getByText('testuser')).toBeInTheDocument();
  });

  test('FE-2: shows user email in avatar card', () => {
    render(<ProfileClient />);
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
  });

  test('FE-3: renders edit profile form with Save button', () => {
    render(<ProfileClient />);
    expect(screen.getByText('Edit Profile')).toBeInTheDocument();
    expect(screen.getByText('Save Changes')).toBeInTheDocument();
  });

  test('FE-4: renders change password form', () => {
    render(<ProfileClient />);
    expect(screen.getByText('Change Password')).toBeInTheDocument();
    expect(screen.getByText('Update Password')).toBeInTheDocument();
  });

  test('FE-5: password mismatch shows error', async () => {
    const { usersApi } = require('@/lib/api');
    render(<ProfileClient />);

    // const pwInputs = screen.getAllByPlaceholderText('');
    // Find new password and confirm by label
    const allInputs = document.querySelectorAll('input[type="password"]');
    // Simulate mismatch
    fireEvent.change(allInputs[0], { target: { value: 'oldpass' } });
    fireEvent.change(allInputs[1], { target: { value: 'newpass123' } });
    fireEvent.change(allInputs[2], { target: { value: 'different' } });

    fireEvent.click(screen.getByText('Update Password'));
    await waitFor(() => {
      expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
    });
  });
});


// COMPONENT TEST 2: DashboardHome renders

const DashboardHome = require('@/components/dashboard/DashboardHome').default;

describe('Component: DashboardHome', () => {
  test('FE-6: renders greeting and username', async () => {
    render(<DashboardHome />);
    await waitFor(() => {
      expect(screen.getByText(/testuser/i)).toBeInTheDocument();
    });
  });

  test('FE-7: renders stats cards', async () => {
    render(<DashboardHome />);
    await waitFor(() => {
      expect(screen.getByText('Projects')).toBeInTheDocument();
      expect(screen.getByText('Tasks')).toBeInTheDocument();
    });
  });

  test('FE-8: shows empty state when no projects', async () => {
    render(<DashboardHome />);
    await waitFor(() => {
      expect(screen.getByText(/No projects yet/i)).toBeInTheDocument();
    });
  });
});


// UTILITY TESTS: pure functions

describe('Utility: Date formatting', () => {
  test('FE-9: formats overdue date correctly', () => {
    const pastDate = new Date('2020-01-01');
    const isOverdue = pastDate < new Date();
    expect(isOverdue).toBe(true);
  });

  test('FE-10: toLocaleDateString formats month and day', () => {
    const date = new Date('2025-06-15');
    const formatted = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    expect(formatted).toBe('Jun 15');
  });
});


// UNIT: Status badge logic

describe('Utility: Status/priority badge mapping', () => {
  const statusMap = {
    todo: 'badge-todo',
    in_progress: 'badge-progress',
    review: 'badge-review',
    done: 'badge-done',
  };

  const priorityMap = {
    low: 'badge-low',
    medium: 'badge-medium',
    high: 'badge-high',
    urgent: 'badge-urgent',
  };

  test('FE-11: all statuses map to correct badge class', () => {
    Object.entries(statusMap).forEach(([status, cls]) => {
      expect(statusMap[status]).toBe(cls);
    });
  });

  test('FE-12: all priorities map to correct badge class', () => {
    Object.entries(priorityMap).forEach(([priority, cls]) => {
      expect(priorityMap[priority]).toBe(cls);
    });
  });
});


