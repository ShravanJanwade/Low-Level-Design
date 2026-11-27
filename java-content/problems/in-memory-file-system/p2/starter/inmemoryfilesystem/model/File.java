package inmemoryfilesystem.model;

import java.util.Objects;

/** A file: its text content, which a write replaces as a whole. */
public final class File extends Node {
    private String content;

    public File(String content) {
        write(content);
    }

    public String read() {
        return content;
    }

    public void write(String content) {
        this.content = Objects.requireNonNull(content, "content");
    }
}
