package inmemoryfilesystem.service;

import inmemoryfilesystem.exception.NoSuchPathException;
import inmemoryfilesystem.exception.NotADirectoryException;
import inmemoryfilesystem.exception.NotAFileException;
import inmemoryfilesystem.model.Directory;
import inmemoryfilesystem.model.File;
import inmemoryfilesystem.model.Node;
import inmemoryfilesystem.model.Path;
import inmemoryfilesystem.model.Permission;
import inmemoryfilesystem.search.FileFilter;
import inmemoryfilesystem.search.FindVisitor;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;

/** An in-memory tree of directories and files, addressed by absolute paths such as /docs/todo.txt. */
public final class FileSystem {
    private final Directory root = new Directory();

    /** Creates the directory and any missing parents, like mkdir -p. An existing one stays as it is. */
    public void mkdir(String path) {
        Path parsed = Path.parse(path);
        Directory current = root;
        for (String name : parsed.names()) {
            current = directoryIn(current, name, parsed);
        }
    }

    /** The names in a directory, in name order; for a file, just its own name. */
    public List<String> ls(String path) {
        Path parsed = Path.parse(path);
        if (nodeAt(parsed) instanceof Directory directory) {
            return directory.names();
        }
        return List.of(parsed.name());
    }

    /** Creates the file or replaces its content. The directory it goes in must already exist. */
    public void writeFile(String path, String content) {
        Objects.requireNonNull(content, "content");
        Path parsed = Path.parse(path);
        if (parsed.isRoot()) {
            throw new NotAFileException(path);
        }
        Directory parent = directoryAt(parsed.parent());
        Optional<Node> existing = parent.get(parsed.name());
        if (existing.isEmpty()) {
            parent.add(parsed.name(), new File(content));
        } else if (existing.get() instanceof File file) {
            file.write(content);
        } else {
            throw new NotAFileException(path);
        }
    }

    /** The whole content of a file. */
    public String readFile(String path) {
        return fileAt(Path.parse(path)).read();
    }

    /** The paths of the files under start that match the filter: depth first, entries in name order. */
    public List<String> find(String start, FileFilter filter) {
        Objects.requireNonNull(filter, "filter");
        Path parsed = Path.parse(start);
        FindVisitor finder = new FindVisitor(filter);
        directoryAt(parsed).accept(parsed, finder);
        return finder.matches();
    }

    /** Moves a file, or a directory with everything inside it, to a new path. */
    public void move(String from, String to) {
        throw new UnsupportedOperationException("Part 3: move the entry and everything inside it to the new path");
    }

    /** Gives a file or directory a new name in the same directory. */
    public void rename(String path, String newName) {
        throw new UnsupportedOperationException("Part 3: give the entry a new name in the same directory");
    }

    /** Replaces what a file or directory allows; an empty set allows nothing. */
    public void setPermissions(String path, Set<Permission> permissions) {
        throw new UnsupportedOperationException("Part 3: replace the entry's permissions");
    }

    /** The directory called name inside parent, created first if it is missing. */
    private static Directory directoryIn(Directory parent, String name, Path path) {
        Optional<Node> existing = parent.get(name);
        if (existing.isEmpty()) {
            Directory created = new Directory();
            parent.add(name, created);
            return created;
        }
        if (existing.get() instanceof Directory directory) {
            return directory;
        }
        throw new NotADirectoryException(path.toString());
    }

    /** Follows the path down from the root, one name at a time. */
    private Node nodeAt(Path path) {
        Node current = root;
        for (String name : path.names()) {
            if (!(current instanceof Directory directory)) {
                throw new NotADirectoryException(path.toString());
            }
            current = directory.get(name).orElseThrow(() -> new NoSuchPathException(path.toString()));
        }
        return current;
    }

    private Directory directoryAt(Path path) {
        if (nodeAt(path) instanceof Directory directory) {
            return directory;
        }
        throw new NotADirectoryException(path.toString());
    }

    private File fileAt(Path path) {
        if (nodeAt(path) instanceof File file) {
            return file;
        }
        throw new NotAFileException(path.toString());
    }
}
