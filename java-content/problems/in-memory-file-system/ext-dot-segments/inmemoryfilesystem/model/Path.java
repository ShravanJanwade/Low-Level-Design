package inmemoryfilesystem.model;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;
import java.util.Objects;

/** An absolute path such as /docs/todo.txt, parsed once into the names along it. */
public record Path(List<String> names) {
    /** The root directory, written "/": a path with no names. */
    public static final Path ROOT = new Path(List.of());

    public Path {
        names = List.copyOf(names);
        names.forEach(Path::requireValidName);
    }

    /**
     * Parses "/" or a slash followed by names joined by single slashes. A "." stays where it is and a
     * ".." climbs to the parent, so /docs/drafts/../todo.txt is /docs/todo.txt and /.. is the root.
     */
    public static Path parse(String text) {
        Objects.requireNonNull(text, "path");
        if (!text.startsWith("/")) {
            throw new IllegalArgumentException("A path starts with /, got \"" + text + "\"");
        }
        if (text.equals("/")) {
            return ROOT;
        }
        Deque<String> names = new ArrayDeque<>();
        for (String name : text.substring(1).split("/", -1)) {
            if (name.equals("..")) {
                names.pollLast();
            } else if (!name.equals(".")) {
                names.addLast(name);
            }
        }
        return new Path(List.copyOf(names));
    }

    public boolean isRoot() {
        return names.isEmpty();
    }

    /** The last name along the path, such as todo.txt. The root has none. */
    public String name() {
        if (isRoot()) {
            throw new IllegalStateException("The root has no name");
        }
        return names.get(names.size() - 1);
    }

    /** The path of the directory this one sits in. The root has none. */
    public Path parent() {
        if (isRoot()) {
            throw new IllegalStateException("The root has no parent");
        }
        return new Path(names.subList(0, names.size() - 1));
    }

    /** This path with one more name at the end. */
    public Path child(String name) {
        List<String> longer = new ArrayList<>(names);
        longer.add(name);
        return new Path(longer);
    }

    /** The path made of the first count names: prefix(1) of /docs/drafts is /docs. */
    public Path prefix(int count) {
        return new Path(names.subList(0, count));
    }

    /** True when this path is the other one or lies anywhere inside it. */
    public boolean startsWith(Path other) {
        return names.size() >= other.names.size() && names.subList(0, other.names.size()).equals(other.names);
    }

    @Override
    public String toString() {
        return "/" + String.join("/", names);
    }

    private static void requireValidName(String name) {
        if (name.isEmpty() || name.equals(".") || name.equals("..") || name.contains("/")) {
            throw new IllegalArgumentException("\"" + name + "\" is not a valid name");
        }
    }
}
