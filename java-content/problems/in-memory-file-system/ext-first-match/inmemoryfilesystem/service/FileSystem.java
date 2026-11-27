package inmemoryfilesystem.service;

import inmemoryfilesystem.exception.NoSuchPathException;
import inmemoryfilesystem.exception.NotADirectoryException;
import inmemoryfilesystem.exception.NotAFileException;
import inmemoryfilesystem.exception.PathAlreadyExistsException;
import inmemoryfilesystem.exception.PermissionDeniedException;
import inmemoryfilesystem.model.Directory;
import inmemoryfilesystem.model.File;
import inmemoryfilesystem.model.Node;
import inmemoryfilesystem.model.Path;
import inmemoryfilesystem.model.Permission;
import inmemoryfilesystem.search.FileFilter;
import inmemoryfilesystem.search.FileInfo;
import inmemoryfilesystem.search.FileWalker;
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
        for (int depth = 0; depth < parsed.names().size(); depth++) {
            current = directoryIn(current, parsed, depth);
        }
    }

    /** The names in a directory, in name order; for a file, just its own name. */
    public List<String> ls(String path) {
        Path parsed = Path.parse(path);
        if (nodeAt(parsed) instanceof Directory directory) {
            require(directory, Permission.READ, parsed);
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
            require(parent, Permission.WRITE, parsed.parent());
            parent.add(parsed.name(), new File(content));
        } else if (existing.get() instanceof File file) {
            require(file, Permission.WRITE, parsed);
            file.write(content);
        } else {
            throw new NotAFileException(path);
        }
    }

    /** The whole content of a file. */
    public String readFile(String path) {
        Path parsed = Path.parse(path);
        File file = fileAt(parsed);
        require(file, Permission.READ, parsed);
        return file.read();
    }

    /** The paths of the files under start that match the filter: depth first, entries in name order. */
    public List<String> find(String start, FileFilter filter) {
        Objects.requireNonNull(filter, "filter");
        Path parsed = Path.parse(start);
        Directory directory = directoryAt(parsed);
        require(directory, Permission.READ, parsed);
        FindVisitor finder = new FindVisitor(filter);
        directory.accept(parsed, finder);
        return finder.matches();
    }

    /** The first file under start that matches, in find's order; the walk stops as soon as it finds one. */
    public Optional<String> findFirst(String start, FileFilter filter) {
        Objects.requireNonNull(filter, "filter");
        Path parsed = Path.parse(start);
        Directory directory = directoryAt(parsed);
        require(directory, Permission.READ, parsed);
        FileWalker walker = new FileWalker(parsed, directory);
        while (walker.hasNext()) {
            FileInfo file = walker.next();
            if (filter.matches(file)) {
                return Optional.of(file.path());
            }
        }
        return Optional.empty();
    }

    /** Moves a file, or a directory with everything inside it, to a new path. */
    public void move(String from, String to) {
        Path source = Path.parse(from);
        Path target = Path.parse(to);
        checkMove(source, target);
        Directory sourceParent = directoryAt(source.parent());
        Node node = sourceParent.get(source.name()).orElseThrow(() -> new NoSuchPathException(from));
        Directory targetParent = directoryAt(target.parent());
        require(sourceParent, Permission.WRITE, source.parent());
        require(targetParent, Permission.WRITE, target.parent());
        if (targetParent.get(target.name()).isPresent()) {
            throw new PathAlreadyExistsException(to);
        }
        sourceParent.remove(source.name());
        targetParent.add(target.name(), node);
    }

    /** Gives a file or directory a new name in the same directory. */
    public void rename(String path, String newName) {
        Path source = Path.parse(path);
        if (source.isRoot()) {
            throw new IllegalArgumentException("The root cannot be renamed");
        }
        move(path, source.parent().child(newName).toString());
    }

    /** Replaces what a file or directory allows; an empty set allows nothing. */
    public void setPermissions(String path, Set<Permission> permissions) {
        Objects.requireNonNull(permissions, "permissions");
        nodeAt(Path.parse(path)).setPermissions(permissions);
    }

    /** The rules a move breaks before any lookup: moving the root, onto the root, or into itself. */
    private static void checkMove(Path source, Path target) {
        if (source.isRoot()) {
            throw new IllegalArgumentException("The root cannot be moved");
        }
        if (target.isRoot()) {
            throw new PathAlreadyExistsException("/");
        }
        if (target.startsWith(source)) {
            throw new IllegalArgumentException("Cannot move " + source + " to " + target + ", inside itself");
        }
    }

    /** The directory one level down along path, created first if it is missing. */
    private static Directory directoryIn(Directory parent, Path path, int depth) {
        String name = path.names().get(depth);
        Optional<Node> existing = parent.get(name);
        if (existing.isPresent()) {
            if (existing.get() instanceof Directory directory) {
                return directory;
            }
            throw new NotADirectoryException(path.toString());
        }
        if (!parent.allows(Permission.WRITE)) {
            throw new PermissionDeniedException(path.prefix(depth).toString(), Permission.WRITE);
        }
        Directory created = new Directory();
        parent.add(name, created);
        return created;
    }

    private static void require(Node node, Permission permission, Path path) {
        if (!node.allows(permission)) {
            throw new PermissionDeniedException(path.toString(), permission);
        }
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
