/**
 * @jest-environment jsdom
 */

import { render, screen } from '@testing-library/react';
import Dashboard from '@/app/dashboard/page';

// Mock React Query
jest.mock('@tanstack/react-query', () => ({
  useQuery: jest.fn(() => ({
    data: {
      data: [
        {
          id: 'svc-1',
          name: 'test-service',
          status: 'healthy',
          health_score: 95,
          metrics: {
            requests_per_second: 1000,
            avg_latency: 50,
            p95_latency: 100,
            p99_latency: 200,
            error_rate: 0.01,
            uptime: 99.9,
          },
          dependencies: [],
          schemas: [],
        },
      ],
    },
    isLoading: false,
  })),
}));

describe('Dashboard', () => {
  it('renders dashboard title', () => {
    render(<Dashboard />);
    expect(screen.getByText(/Dashboard/i)).toBeInTheDocument();
  });

  it('displays service metrics', () => {
    render(<Dashboard />);
    expect(screen.getByText(/Total Services/i)).toBeInTheDocument();
    expect(screen.getByText(/Healthy/i)).toBeInTheDocument();
  });
});
