package inmemoryfilesystem.search;

import java.util.Objects;

/** A rule a file must meet to be found. Rules combine with and, or and not into larger rules. */
@FunctionalInterface
public interface FileFilter {
    boolean matches(FileInfo file);

    /** Files that match this rule and the other one. */
    default FileFilter and(FileFilter other) {
        Objects.requireNonNull(other, "other");
        return file -> matches(file) && other.matches(file);
    }

    /** Files that match this rule, the other one, or both. */
    default FileFilter or(FileFilter other) {
        Objects.requireNonNull(other, "other");
        return file -> matches(file) || other.matches(file);
    }

    /** Files that this rule rejects. */
    default FileFilter not() {
        return file -> !matches(file);
    }

    /** Files with exactly this name, such as todo.txt. */
    static FileFilter named(String name) {
        Objects.requireNonNull(name, "name");
        return file -> file.name().equals(name);
    }

    /** Files with this extension, given without its dot: "txt". An empty string finds files with none. */
    static FileFilter hasExtension(String extension) {
        Objects.requireNonNull(extension, "extension");
        if (extension.startsWith(".")) {
            throw new IllegalArgumentException("Give the extension without its dot, got " + extension);
        }
        return file -> file.extension().equals(extension);
    }

    /** Files of more than this many bytes. */
    static FileFilter largerThan(long bytes) {
        requireSize(bytes);
        return file -> file.size() > bytes;
    }

    /** Files of fewer than this many bytes. */
    static FileFilter smallerThan(long bytes) {
        requireSize(bytes);
        return file -> file.size() < bytes;
    }

    private static void requireSize(long bytes) {
        if (bytes < 0) {
            throw new IllegalArgumentException("A size limit cannot be negative, got " + bytes);
        }
    }
}
