package inmemoryfilesystem.model;

import java.util.List;
import java.util.NavigableMap;
import java.util.Objects;
import java.util.Optional;
import java.util.TreeMap;

/** A directory: its entries by name, kept in name order so that listing them needs no sort. */
public final class Directory extends Node {
    private final NavigableMap<String, Node> entries = new TreeMap<>();

    /** The entry with this name, if there is one. */
    public Optional<Node> get(String name) {
        return Optional.ofNullable(entries.get(name));
    }

    /** Adds an entry under a name that must still be free. */
    public void add(String name, Node node) {
        Objects.requireNonNull(node, "node");
        if (entries.putIfAbsent(name, node) != null) {
            throw new IllegalStateException(name + " is already taken");
        }
    }

    /** Takes the entry with this name out of the directory and returns it. */
    public Node remove(String name) {
        Node removed = entries.remove(name);
        if (removed == null) {
            throw new IllegalStateException("No entry named " + name);
        }
        return removed;
    }

    /** The names of the entries, in name order. */
    public List<String> names() {
        return List.copyOf(entries.keySet());
    }

    /** Visits this directory, then each entry in name order, unless the visitor skips them. */
    @Override
    public void accept(Path path, NodeVisitor visitor) {
        if (visitor.visitDirectory(path, this)) {
            entries.forEach((name, node) -> node.accept(path.child(name), visitor));
        }
    }
}
