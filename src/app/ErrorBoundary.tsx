import { Component, type ReactNode } from 'react';
import { content } from '../content';
import { createBackup, deliverBackup } from '../db/backup';
import { Button, Card, Page } from '../ui/kit';

/** Last-resort screen: says something broke, and still lets the learner save their progress. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { error: unknown; msg: string | null }> {
  state = { error: null as unknown, msg: null as string | null };

  static getDerivedStateFromError(error: unknown) { return { error: error ?? new Error('Unknown error') }; }

  private exportBackup = async () => {
    try {
      const how = await deliverBackup(await createBackup(content.version));
      if (how !== 'cancelled') this.setState({ msg: 'Backup saved.' });
    } catch { this.setState({ msg: 'The backup could not be created.' }); }
  };

  render() {
    if (!this.state.error) return this.props.children;
    const { error, msg } = this.state;
    return (
      <Page>
        <Card className="mt-10 space-y-4">
          <h1 className="text-2xl font-semibold">Something went wrong</h1>
          <p className="text-ink-2">Answers saved before this are still on this device. Go back to the home screen and try again; if it keeps happening, export a backup.</p>
          <p className="break-words text-sm text-ink-3">{error instanceof Error ? error.message : String(error)}</p>
          <Button className="w-full" onClick={() => { location.hash = ''; location.reload(); }}>Back to home</Button>
          <Button variant="secondary" className="w-full" onClick={() => void this.exportBackup()}>Export backup</Button>
          {msg && <p className="text-sm text-ink-2" role="status">{msg}</p>}
        </Card>
      </Page>
    );
  }
}
