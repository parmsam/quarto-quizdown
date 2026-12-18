local check_answers = true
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

-- Reads `quizdown: check-answers:` and `quizdown: footer:` from the
-- document's YAML header.
local function readMeta(meta)
  local opts = meta['quizdown']
  if type(opts) ~= 'table' then return end

  local f = opts['footer']
  if type(f) == 'boolean' then
    if not f then footer = 'false' end
  elseif f ~= nil then
    footer = pandoc.utils.stringify(f)
  end

  local value = opts['check-answers']
  if value == nil then value = opts['check_answers'] end
  if value == nil then return end
  if type(value) == 'boolean' then
    check_answers = value
  else
    local s = pandoc.utils.stringify(value):lower()
    check_answers = not (s == 'false' or s == 'no' or s == 'off' or s == '0')
  end
end

local function renderQuiz(block)
  if block.classes:includes('{quizdown}') or block.classes:includes('quizdown') then
    ensureHtmlDeps()
    local attr = ' data-check-answers="' .. tostring(check_answers) .. '"'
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
