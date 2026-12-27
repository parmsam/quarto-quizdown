local check_answers = true
local answer_letters = false
local progress = false
local progress_position = nil
local image_zoom = true
local footer = nil

local function ensureHtmlDeps()
  quarto.doc.add_html_dependency({
    name = 'quizdown',
        version = '0.6.0',
    scripts = {
      'assets/quizdown.js',
      'assets/quizdownKatex.js',
      'assets/quizdownHighlight.js',
      'assets/quizdown-init.js'
    }
  })
end

local function escapeAttr(s)
  return (s:gsub('&', '&amp;'):gsub('"', '&quot;'):gsub('<', '&lt;'):gsub('>', '&gt;'))
end

-- Reads an on/off option, spelled with a hyphen or an underscore.
local function readFlag(opts, name, default)
  local value = opts[name]
  if value == nil then value = opts[(name:gsub('-', '_'))] end
  if value == nil then return default end
  if type(value) == 'boolean' then return value end
  local s = pandoc.utils.stringify(value):lower()
  return not (s == 'false' or s == 'no' or s == 'off' or s == '0')
end

-- Reads the document-wide settings under `quizdown:` in the YAML header.
local function readMeta(meta)
  local opts = meta['quizdown']
  if type(opts) ~= 'table' then return end

  local f = opts['footer']
  if type(f) == 'boolean' then
    if not f then footer = 'false' end
  elseif f ~= nil then
    footer = pandoc.utils.stringify(f)
  end

  check_answers = readFlag(opts, 'check-answers', check_answers)
  answer_letters = readFlag(opts, 'answer-letters', answer_letters)
  progress = readFlag(opts, 'progress', progress)
  image_zoom = readFlag(opts, 'image-zoom', image_zoom)

  local position = opts['progress-position'] or opts['progress_position']
  if position ~= nil then
    progress_position = pandoc.utils.stringify(position)
  end
end

local function renderQuiz(block)
  if block.classes:includes('{quizdown}') or block.classes:includes('quizdown') then
    ensureHtmlDeps()
    local attr = ' data-check-answers="' .. tostring(check_answers) .. '"'
      .. ' data-answer-letters="' .. tostring(answer_letters) .. '"'
      .. ' data-progress="' .. tostring(progress) .. '"'
      .. ' data-image-zoom="' .. tostring(image_zoom) .. '"'
    if progress_position ~= nil then
      attr = attr .. ' data-progress-position="' .. escapeAttr(progress_position) .. '"'
    end
    if footer ~= nil then
      attr = attr .. ' data-footer="' .. escapeAttr(footer) .. '"'
    end
    return pandoc.RawBlock('html',
      '<div class="quizdown"' .. attr .. '>\n' .. block.text .. '\n</div>')
  end
end

if quarto.doc.is_format("html:js") then
  ensureHtmlDeps()
end

return {
  { Meta = readMeta },
  { CodeBlock = renderQuiz }
}
