import {
  readdirSync,
  readFileSync,
  statSync
} from "node:fs";
import { join } from "node:path";

const DOCS_DIR = join(process.cwd(), "docs");

// The Source Anchor is an authoritative plain-text artifact stored with a
// Markdown extension. Its adopted vNext title intentionally has no Markdown
// heading marker. All other integrity checks remain applicable.
const TITLE_HEADER_EXEMPTIONS = new Set([
  join(DOCS_DIR, "sources", "SOURCE_ANCHOR_CONTROLLED_EMAIL_INTAKE_ENGINE.md")
]);

const CONVERSATION_RESIDUE_PATTERNS = [
  {
    label: "screenshot confirmation",
    pattern: /screenshot jasno pokazuje/i
  },
  {
    label: "copy instruction",
    pattern: /kopiraj sledeći sadržaj/i
  },
  {
    label: "workflow status wrapper",
    pattern: /status nakon tvog koraka/i
  },
  {
    label: "commit confirmation wrapper",
    pattern: /commit je uspešno napravljen/i
  },
  {
    label: "push confirmation wrapper",
    pattern: /push je uspešno izvršen/i
  },
  {
    label: "terminal prompt",
    pattern: /@Baobob80\s+➜/
  },
  {
    label: "git status transcript",
    pattern: /nothing to commit, working tree clean/i
  },
  {
    label: "git branch transcript",
    pattern: /switched to branch ['"]/i
  },
  {
    label: "git tracking transcript",
    pattern: /your branch is (ahead of|behind|up to date with)/i
  }
];

function getAllFiles(dir) {
  const entries = readdirSync(dir);

  return entries.flatMap(entry => {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);

    if (stat.isDirectory()) {
      return getAllFiles(fullPath);
    }

    return [fullPath];
  });
}

function hasStandaloneEofArtifact(content) {
  return content
    .split("\n")
    .some(line => line.trim() === "EOF");
}

function hasInlineEofArtifact(content) {
  return content
    .split("\n")
    .some(line => {
      const trimmed = line.trim();

      if (trimmed === "" || trimmed === "EOF") {
        return false;
      }

      return trimmed.startsWith("EOF") || trimmed.includes("EOF OF");
    });
}

function findConversationResidue(content) {
  const lines = content.split("\n");

  for (let index = 0; index < lines.length; index += 1) {
    for (const rule of CONVERSATION_RESIDUE_PATTERNS) {
      if (rule.pattern.test(lines[index])) {
        return {
          label: rule.label,
          line: index + 1
        };
      }
    }
  }

  return null;
}

function validateContent(content, path, requireTitle = true) {
  if (!content.trim()) {
    throw new Error(`DOC_ERROR: empty file → ${path}`);
  }

  if (content.includes("<<'EOF'") || content.includes("cat >")) {
    throw new Error(`DOC_ERROR: heredoc residue detected → ${path}`);
  }

  if (hasStandaloneEofArtifact(content)) {
    throw new Error(`DOC_ERROR: standalone EOF artifact detected → ${path}`);
  }

  if (hasInlineEofArtifact(content)) {
    throw new Error(`DOC_ERROR: inline EOF artifact detected → ${path}`);
  }

  const conversationResidue = findConversationResidue(content);

  if (conversationResidue) {
    throw new Error(
      `DOC_ERROR: ${conversationResidue.label} detected at line ` +
      `${conversationResidue.line} → ${path}`
    );
  }

  if (requireTitle && !content.startsWith("# ")) {
    throw new Error(`DOC_ERROR: missing title header → ${path}`);
  }

  if (!content.endsWith("\n")) {
    throw new Error(`DOC_ERROR: file must end with newline → ${path}`);
  }
}

function validateFile(path) {
  const content = readFileSync(path, "utf-8");
  validateContent(
    content,
    path,
    !TITLE_HEADER_EXEMPTIONS.has(path)
  );
}

function assertRejects(name, content) {
  try {
    validateContent(content, `self-test:${name}`);
  } catch {
    return;
  }

  throw new Error(`DOC_SELF_TEST_ERROR: invalid sample accepted → ${name}`);
}

function runSelfTests() {
  validateContent("# Valid Document\n\nValid content.\n", "self-test:valid");
  validateContent(
    "SOURCE ANCHOR — TEST\n\nValid source content.\n",
    "self-test:title-exemption",
    false
  );

  assertRejects("empty", "");
  assertRejects("missing-title", "Content without title.\n");
  assertRejects("missing-newline", "# Missing Newline");
  assertRejects("standalone-eof", "# Invalid\n\nEOF\n");
  assertRejects(
    "heredoc-residue",
    "# Invalid\n\ncat > file.md <<'EOF'\n"
  );
  assertRejects(
    "conversation-wrapper",
    "# Invalid\n\nStatus nakon tvog koraka\n"
  );
  assertRejects(
    "terminal-transcript",
    "# Invalid\n\nnothing to commit, working tree clean\n"
  );
}

function main() {
  console.log("Running doc integrity check...\n");

  try {
    runSelfTests();

    const files = getAllFiles(DOCS_DIR)
      .filter(path => path.endsWith(".md"));

    for (const file of files) {
      validateFile(file);
    }

    console.log(
      `DOC CHECK PASSED: all governed docs are clean (${files.length} files)`
    );
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}

main();
