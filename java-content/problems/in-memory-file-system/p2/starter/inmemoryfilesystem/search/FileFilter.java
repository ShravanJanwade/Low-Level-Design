package inmemoryfilesystem.search;

/** A rule a file must meet to be found. Rules combine with and, or and not into larger rules. */
@FunctionalInterface
public interface FileFilter {
    boolean matches(FileInfo file);

    /** Files that match this rule and the other one. */
    default FileFilter and(FileFilter other) {
        throw new UnsupportedOperationException("Part 2: match files that both rules match");
    }

    /** Files that match this rule, the other one, or both. */
    default FileFilter or(FileFilter other) {
        throw new UnsupportedOperationException("Part 2: match files that either rule matches");
    }

    /** Files that this rule rejects. */
    default FileFilter not() {
        throw new UnsupportedOperationException("Part 2: match the files this rule rejects");
    }

    /** Files with exactly this name, such as todo.txt. */
    static FileFilter named(String name) {
        throw new UnsupportedOperationException("Part 2: match files with exactly this name");
    }

    /** Files with this extension, given without its dot: "txt". An empty string finds files with none. */
    static FileFilter hasExtension(String extension) {
        throw new UnsupportedOperationException("Part 2: match files with this extension");
    }

    /** Files of more than this many bytes. */
    static FileFilter largerThan(long bytes) {
        throw new UnsupportedOperationException("Part 2: match files of more than this many bytes");
    }

    /** Files of fewer than this many bytes. */
    static FileFilter smallerThan(long bytes) {
        throw new UnsupportedOperationException("Part 2: match files of fewer than this many bytes");
    }
}
