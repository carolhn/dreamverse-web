import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../dialog';
import type { ComponentProps } from 'react';

describe('Dialog', () => {
  function renderDialog(props: ComponentProps<typeof DialogContent> = {}) {
    return render(
      <Dialog>
        <DialogTrigger render={<Button />}>Open dream</DialogTrigger>

        <DialogContent {...props}>
          <DialogHeader>
            <DialogTitle>Dream details</DialogTitle>

            <DialogDescription>Explore your dream interpretation.</DialogDescription>
          </DialogHeader>

          <p>From Fall to Forest</p>

          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>,
    );
  }

  async function openDialog(user: ReturnType<typeof userEvent.setup>) {
    await user.click(
      screen.getByRole('button', {
        name: 'Open dream',
      }),
    );

    return screen.findByRole('dialog', {
      name: 'Dream details',
    });
  }

  describe('Rendering', () => {
    it('should render the dialog trigger', () => {
      renderDialog();

      expect(
        screen.getByRole('button', {
          name: 'Open dream',
        }),
      ).toBeInTheDocument();
    });

    it('should keep the dialog closed initially', () => {
      renderDialog();

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('should render the dialog content when opened', async () => {
      const user = userEvent.setup();

      renderDialog();

      const dialog = await openDialog(user);

      expect(dialog).toBeInTheDocument();

      expect(
        within(dialog).getByRole('heading', {
          name: 'Dream details',
        }),
      ).toBeInTheDocument();

      expect(within(dialog).getByText('Explore your dream interpretation.')).toBeInTheDocument();

      expect(within(dialog).getByText('From Fall to Forest')).toBeInTheDocument();

      expect(
        within(dialog).getByRole('button', {
          name: 'Cancel',
        }),
      ).toBeInTheDocument();
    });

    it('should display the close button by default', async () => {
      const user = userEvent.setup();

      renderDialog();

      const dialog = await openDialog(user);

      expect(
        within(dialog).getByRole('button', {
          name: 'Close dialog',
        }),
      ).toBeInTheDocument();
    });

    it('should support hiding the close button', async () => {
      const user = userEvent.setup();

      renderDialog({
        showCloseButton: false,
      });

      const dialog = await openDialog(user);

      expect(
        within(dialog).queryByRole('button', {
          name: 'Close dialog',
        }),
      ).not.toBeInTheDocument();
    });
  });

  describe('Interaction', () => {
    it('should close the dialog using the close button', async () => {
      const user = userEvent.setup();

      renderDialog();

      const dialog = await openDialog(user);

      await user.click(
        within(dialog).getByRole('button', {
          name: 'Close dialog',
        }),
      );

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });
    });

    it('should close the dialog using a footer action', async () => {
      const user = userEvent.setup();

      renderDialog();

      const dialog = await openDialog(user);

      await user.click(
        within(dialog).getByRole('button', {
          name: 'Cancel',
        }),
      );

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });
    });

    it('should close the dialog when Escape is pressed', async () => {
      const user = userEvent.setup();

      renderDialog();

      await openDialog(user);

      await user.keyboard('{Escape}');

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });
    });

    it('should allow reopening the dialog', async () => {
      const user = userEvent.setup();

      renderDialog();

      await openDialog(user);

      await user.keyboard('{Escape}');

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });

      expect(await openDialog(user)).toBeInTheDocument();
    });
  });

  describe('Customization', () => {
    it('should support custom content classes', async () => {
      const user = userEvent.setup();

      renderDialog({
        className: 'max-w-lg',
      });

      const dialog = await openDialog(user);

      expect(dialog).toHaveClass('max-w-lg');
      expect(dialog).not.toHaveClass('max-w-md');
    });

    it('should support custom classes in dialog sections', () => {
      render(
        <Dialog defaultOpen>
          <DialogContent>
            <DialogHeader className="gap-4">
              <DialogTitle className="text-2xl">Dream details</DialogTitle>

              <DialogDescription className="text-base">Your interpretation</DialogDescription>
            </DialogHeader>

            <DialogFooter className="gap-4">Footer actions</DialogFooter>
          </DialogContent>
        </Dialog>,
      );

      const title = screen.getByRole('heading', {
        name: 'Dream details',
      });

      const header = title.closest('[data-slot="dialog-header"]');

      expect(header).toHaveClass('gap-4');
      expect(header).not.toHaveClass('gap-2');

      expect(title).toHaveClass('text-2xl');

      expect(screen.getByText('Your interpretation')).toHaveClass('text-base');

      expect(screen.getByText('Footer actions')).toHaveClass('gap-4');
    });
  });

  describe('Accessibility', () => {
    it('should provide an accessible dialog name', async () => {
      const user = userEvent.setup();

      renderDialog();

      const dialog = await openDialog(user);

      expect(dialog).toHaveAccessibleName('Dream details');
    });

    it('should provide an accessible dialog description', async () => {
      const user = userEvent.setup();

      renderDialog();

      const dialog = await openDialog(user);

      expect(dialog).toHaveAccessibleDescription('Explore your dream interpretation.');
    });

    it('should open the dialog using the keyboard', async () => {
      const user = userEvent.setup();

      renderDialog();

      await user.tab();

      expect(
        screen.getByRole('button', {
          name: 'Open dream',
        }),
      ).toHaveFocus();

      await user.keyboard('{Enter}');

      expect(await screen.findByRole('dialog')).toBeInTheDocument();
    });

    it('should move focus inside the dialog when opened', async () => {
      const user = userEvent.setup();

      renderDialog();

      const dialog = await openDialog(user);

      await waitFor(() => {
        expect(dialog.contains(document.activeElement)).toBe(true);
      });
    });

    it('should restore focus to the trigger after closing', async () => {
      const user = userEvent.setup();

      renderDialog();

      await user.tab();
      await user.keyboard('{Enter}');

      await screen.findByRole('dialog');

      await user.keyboard('{Escape}');

      await waitFor(() => {
        expect(
          screen.getByRole('button', {
            name: 'Open dream',
          }),
        ).toHaveFocus();
      });
    });
  });

  describe('Controlled state', () => {
    it('should support controlled opening and closing', async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();

      function ControlledDialog() {
        const [open, setOpen] = useState(false);

        return (
          <Dialog
            open={open}
            onOpenChange={(nextOpen) => {
              setOpen(nextOpen);
              onOpenChange(nextOpen);
            }}
          >
            <DialogTrigger render={<Button />}>Open dream</DialogTrigger>

            <DialogContent>
              <DialogHeader>
                <DialogTitle>Dream details</DialogTitle>
                <DialogDescription>Your interpretation</DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>
        );
      }

      render(<ControlledDialog />);

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

      await openDialog(user);

      expect(onOpenChange).toHaveBeenCalledWith(true);

      await user.click(
        screen.getByRole('button', {
          name: 'Close dialog',
        }),
      );

      expect(onOpenChange).toHaveBeenLastCalledWith(false);

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });
    });
  });
});
