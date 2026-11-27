package inmemoryfilesystem.model;

import java.nio.charset.StandardCharsets;
import java.util.Objects;

/** A file: its text content, which a write replaces as a whole, and that content's size in bytes. */
public final class File extends Node {
    private String content;
    private long size;

    public File(String content) {
        write(content);
    }

    public String read() {
        return content;
    }

    public void write(String content) {
        this.content = Objects.requireNonNull(content, "content");
        this.size = content.getBytes(StandardCharsets.UTF_8).length;
    }

    /** The content's length in UTF-8 bytes, worked out once per write. */
    public long size() {
        return size;
    }

    @Override
    public void accept(Path path, NodeVisitor visitor) {
        visitor.visitFile(path, this);
    }
}
