import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../App';

describe('Joineazy Assignment Dashboard', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('enforces strict admin data isolation between professors', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Switch to Professor tab and sign in as Prof. Elena Vance (admin-1)
    await user.click(screen.getByRole('tab', { name: /Professor/i }));
    await user.click(screen.getByRole('button', { name: /Prof\. Elena Vance/i }));

    // Wait for initial skeleton to finish
    await waitFor(() => {
      expect(screen.getByText('Distributed Consensus & Raft Lab')).toBeInTheDocument();
    });

    // Should NOT see Prof. Arjun Mehta's assignment
    expect(screen.queryByText('API Rate Limiter Design Document')).not.toBeInTheDocument();
  });

  it('allows signing in via the university email form', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText(/University Email/i), 'aarav.sharma@joineazy.edu');
    await user.click(screen.getByRole('button', { name: /^Sign In$/i }));

    await waitFor(() => {
      expect(screen.getByText('3 of 5 submitted')).toBeInTheDocument();
    });
  });

  it('completes the two-step student submission flow and updates progress', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Sign in as Aarav Sharma (student-1: initially 3 of 5 submitted)
    await user.click(screen.getByRole('button', { name: /Aarav Sharma/i }));

    await waitFor(() => {
      expect(screen.getByText('3 of 5 submitted')).toBeInTheDocument();
    });

    // Step 1: Click "Yes, I have submitted" on the pending React Accessibility assignment
    const cardHeading = screen.getByRole('heading', {
      name: 'React Accessibility & Keyboard Audit',
    });
    const card = cardHeading.closest('article');
    expect(card).not.toBeNull();

    await user.click(within(card!).getByRole('button', { name: /Yes, I have submitted/i }));

    // Step 2: AlertDialog opens, confirm button disabled until checkbox is checked
    const dialog = screen.getByRole('alertdialog');
    const confirmBtn = within(dialog).getByRole('button', { name: /Confirm Submission/i });
    expect(confirmBtn).toBeDisabled();

    await user.click(within(dialog).getByRole('checkbox'));
    expect(confirmBtn).toBeEnabled();

    await user.click(confirmBtn);

    // Progress updates to 4 of 5 submitted
    await waitFor(() => {
      expect(screen.getByText('4 of 5 submitted')).toBeInTheDocument();
    });
  });

  it('allows admin to create an assignment for selected students only', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('tab', { name: /Professor/i }));
    await user.click(screen.getByRole('button', { name: /Prof\. Elena Vance/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /New Assignment/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /New Assignment/i }));

    const dialog = screen.getByRole('dialog');
    await user.type(within(dialog).getByLabelText(/Title/i), 'GraphQL Security Lab');
    await user.type(
      within(dialog).getByLabelText(/Description/i),
      'Audit query depth limiting and upload your report.',
    );
    await user.type(
      within(dialog).getByLabelText(/External Drive Link/i),
      'https://drive.google.com/drive/folders/graphql-lab',
    );

    // Target selected students -> Priya Nair only
    await user.click(within(dialog).getByLabelText(/Selected students/i));
    await user.click(within(dialog).getByLabelText(/Priya Nair/i));
    await user.click(within(dialog).getByRole('button', { name: /Publish Assignment/i }));

    await waitFor(() => {
      expect(screen.getByText('GraphQL Security Lab')).toBeInTheDocument();
    });

    // Switch to Aarav Sharma (not selected) -> should NOT see GraphQL Security Lab
    await user.click(screen.getByRole('button', { name: /Switch user persona/i }));
    await user.click(screen.getByRole('menuitemradio', { name: /Aarav Sharma/i }));

    await waitFor(() => {
      expect(screen.getByText('3 of 5 submitted')).toBeInTheDocument();
    });
    expect(screen.queryByText('GraphQL Security Lab')).not.toBeInTheDocument();
  }, 15000);

  it('supports attaching a Drive link, viewing receipt, and withdrawing a submission', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Aarav Sharma/i }));
    await waitFor(() => {
      expect(screen.getByText('3 of 5 submitted')).toBeInTheDocument();
    });

    const cardHeading = screen.getByRole('heading', {
      name: 'React Accessibility & Keyboard Audit',
    });
    const card = cardHeading.closest('article')!;
    await user.click(within(card).getByRole('button', { name: /Yes, I have submitted/i }));

    const dialog = screen.getByRole('alertdialog');
    await user.type(
      within(dialog).getByLabelText(/Your Drive File Link/i),
      'https://drive.google.com/file/d/aarav-a11y/view',
    );
    await user.type(within(dialog).getByLabelText(/Note to Professor/i), 'WCAG fixes verified.');
    await user.click(within(dialog).getByRole('checkbox'));
    await user.click(within(dialog).getByRole('button', { name: /Confirm Submission/i }));

    await waitFor(() => {
      expect(screen.getByText('4 of 5 submitted')).toBeInTheDocument();
    });

    // Open receipt & verify link/note
    const updatedCard = screen
      .getByRole('heading', { name: 'React Accessibility & Keyboard Audit' })
      .closest('article')!;
    await user.click(within(updatedCard).getByRole('button', { name: /View Receipt/i }));

    const receiptDialog = screen.getByRole('dialog');
    expect(
      within(receiptDialog).getByText('https://drive.google.com/file/d/aarav-a11y/view'),
    ).toBeInTheDocument();
    expect(within(receiptDialog).getByText(/WCAG fixes verified\./i)).toBeInTheDocument();

    // Withdraw & resubmit
    await user.click(within(receiptDialog).getByRole('button', { name: /Withdraw & Resubmit/i }));
    await user.click(within(receiptDialog).getByRole('button', { name: /Yes, Withdraw/i }));

    await waitFor(() => {
      expect(screen.getByText('3 of 5 submitted')).toBeInTheDocument();
    });
  }, 15000);
});
