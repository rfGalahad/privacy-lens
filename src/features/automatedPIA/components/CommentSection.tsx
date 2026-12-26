import { useRef } from 'react';
import { Download, Paperclip, X } from 'lucide-react';

import { Button, ComboBox, TextField } from '@/components/ui';
import { formatDate } from '@/utils/date';
import { getInitials } from '@/utils/string';
import type { CommentRole } from '@/lib/supabase/comments';

import { useCommentSection } from '../hooks/useCommentSection';


export const CommentSection = ({
  piaId,
  viewerRole,
  sections = [],
  readOnly = false,
}: {
  piaId: string;
  viewerRole: CommentRole;
  sections?: string[];
  readOnly?: boolean;
}) => {

  const {
    userId, 
    comments, 
    isLoading, 
    isError, 
    refetch,
    form, 
    files, 
    addFiles, 
    removeFile, 
    download, 
    isPosting,
  } = useCommentSection(piaId, readOnly, viewerRole);

  const fileRef = useRef<HTMLInputElement>(null);

  const chip =
    'inline-flex max-w-full items-center gap-1.5 rounded-sm border border-border px-2 py-1 text-xs text-text-primary';

  return (
    <section className="flex flex-col gap-4" aria-labelledby="comments-heading">
      <h2 id="comments-heading" className="text-lg font-semibold text-text-primary">
        Comments
        {comments.length > 0 && (
          <span className="ml-2 text-sm font-normal text-text-secondary">{comments.length}</span>
        )}
      </h2>

      {isLoading && <p className="text-sm text-text-secondary">Loading comments…</p>}
      {isError && (
        <div className="flex items-center gap-3 text-sm text-text-secondary">
          <p>Couldn’t load comments.</p>
          <Button size="sm" label="Try again" onClick={() => refetch()} />
        </div>
      )}
      {!isLoading && !isError && comments.length === 0 && (
        <p className="rounded-sm border border-dashed border-border p-6 text-center text-sm text-text-secondary">
          {readOnly ? 'No comments were posted.' : 'No comments yet. Start the discussion below.'}
        </p>
      )}

      {comments.length > 0 && (
        <ul className="flex flex-col gap-4">
          {comments.map((c) => {
            const mine = c.author_id === userId && c.author_role === viewerRole;
            const author = c.author_name ?? 'Unknown';
            const roleLabel = c.author_role === 'owner' ? 'Analyst' : 'Reviewer';
            return (
              <li key={c.id} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-xs font-semibold text-text-secondary"
                >
                  {getInitials(author)}
                </span>
                <div className={`flex min-w-0 flex-1 flex-col gap-1.5 rounded-sm border border-border p-3 ${mine ? 'bg-hover' : 'bg-surface'}`}>
                  <div className="flex flex-wrap items-baseline gap-x-2 text-xs text-text-secondary">
                    <span className="text-sm font-semibold text-text-primary">{mine ? 'You' : author}</span>
                    <span>{roleLabel}</span>
                    <time dateTime={c.created_at}>{formatDate(c.created_at)}</time>
                    {c.section && <span className="ml-auto rounded-sm border border-border px-1.5">{c.section}</span>}
                  </div>
                  <p className="whitespace-pre-wrap wrap-break-word text-sm text-text-primary">{c.body}</p>
                  {c.attachments.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {c.attachments.map((a) => (
                        <button key={a.path} type="button" className={`${chip} hover:text-accent`} onClick={() => download(a)}>
                          <Download className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{a.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {readOnly ? (
        <p className="text-sm text-text-secondary">This thread is read-only.</p>
      ) : (
        <div className="flex flex-col gap-3 border-t border-border pt-4">
          {sections.length > 0 && (
            <form.AppField name="section">
              {() => <ComboBox label="Related section" placeholder="General" options={sections} size="md" />}
            </form.AppField>
          )}

          <form.AppField name="body">
            {() => (
              <TextField
                multiline
                label="Comment"
                placeholder="Ask for clarification or reply"
                rows={3}
                maxLength={5000}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                    e.preventDefault();
                    form.handleSubmit();
                  }
                }}
              />
            )}
          </form.AppField>

          {files.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {files.map((f, i) => (
                <li key={`${f.name}-${i}`} className={chip}>
                  <span className="truncate">{f.name}</span>
                  <button type="button" aria-label={`Remove ${f.name}`} disabled={isPosting} onClick={() => removeFile(i)}>
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <input
              ref={fileRef}
              type="file"
              multiple
              hidden
              accept=".pdf,.png,.jpg,.jpeg,.docx,.xlsx"
              onChange={(e) => {
                addFiles(e.target.files);
                // Reset so the same file can be picked again after removal
                e.target.value = '';
              }}
            />
            <button
              type="button"
              className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary disabled:opacity-60"
              disabled={isPosting}
              onClick={() => fileRef.current?.click()}
            >
              <Paperclip className="h-4 w-4" />
              Attach files
            </button>
            <form.Subscribe selector={(state) => state.values.body.trim().length > 0}>
              {(hasBody) => (
                <Button
                  size="sm"
                  label={isPosting ? 'Posting…' : 'Post comment'}
                  disabled={!hasBody || isPosting}
                  onClick={() => form.handleSubmit()}
                />
              )}
            </form.Subscribe>
          </div>
        </div>
      )}
    </section>
  );
};