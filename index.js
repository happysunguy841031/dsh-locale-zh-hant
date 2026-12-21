/**
 * Host half: make the assistant answer in Traditional Chinese.
 *
 * DSH appends a registered section to the system prompt of every agent in this
 * scope. The section sits immediately after the deployment persona suffix so it
 * wins over an earlier "reply in the user's language" rule, while explicitly
 * leaving code, commands, file paths and quoted text alone.
 */
export const inject = ['systemPrompt']

const SECTION_NAME = 'locale:zh-hant-reply-language'

const REPLY_LANGUAGE_INSTRUCTIONS = [
  '## Reply language',
  '',
  'Write every reply to the user in Traditional Chinese (Taiwan usage) unless the user explicitly asks for a different language.',
  'Keep code, commands, file paths, identifiers, log excerpts, and text quoted from files or the user unchanged.',
  'Do not translate stored file contents or change code merely to satisfy this language preference.',
].join('\n')

export function apply(ctx) {
  const systemPrompt = ctx.systemPrompt
  if (systemPrompt === undefined || typeof systemPrompt.section !== 'function') return

  const suffixOrder = typeof systemPrompt.getSectionOrder === 'function'
    ? systemPrompt.getSectionOrder('DEPLOYMENT_PERSONA_SUFFIX')
    : 10200

  ctx.effect(
    () => systemPrompt.section({
      name: SECTION_NAME,
      order: suffixOrder + 1,
      interpolate: false,
      text: REPLY_LANGUAGE_INSTRUCTIONS,
    }),
    'zh-hant: Traditional Chinese reply language',
  )
}
