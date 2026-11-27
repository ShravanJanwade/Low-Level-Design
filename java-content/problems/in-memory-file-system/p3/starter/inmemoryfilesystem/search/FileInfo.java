package inmemoryfilesystem.search;

import java.util.Objects;

/** What a filter may look at: one file's path and size, as the search found them. */
public record FileInfo(String path, long size) {
    public FileInfo {
        Objects.requireNonNull(path, "path");
        if (!path.startsWith("/") || path.endsWith("/")) {
            throw new IllegalArgumentException("A file's path starts with / and ends with its name, got " + path);
        }
        if (size < 0) {
            throw new IllegalArgumentException("A size cannot be negative, got " + size);
        }
    }

    /** The last name along the path, such as todo.txt. */
    public String name() {
        return path.substring(path.lastIndexOf('/') + 1);
    }

    /** The part of the name after its last dot: gz for archive.tar.gz, and "" for README or .bashrc. */
    public String extension() {
        String name = name();
        int dot = name.lastIndexOf('.');
        return dot <= 0 ? "" : name.substring(dot + 1);
    }
}
