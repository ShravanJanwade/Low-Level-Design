package inmemoryfilesystem.search;

import inmemoryfilesystem.model.Directory;
import inmemoryfilesystem.model.File;
import inmemoryfilesystem.model.Node;
import inmemoryfilesystem.model.Path;
import inmemoryfilesystem.model.Permission;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

/**
 * Hands out the files under a directory one at a time, in the same order as find, so a caller can
 * stop as soon as it has what it needs. Directories that cannot be listed are skipped.
 */
public final class FileWalker implements Iterator<FileInfo> {
    private final Deque<Map.Entry<Path, Node>> pending = new ArrayDeque<>();
    private FileInfo next;

    public FileWalker(Path start, Directory directory) {
        pending.push(Map.entry(start, directory));
        advance();
    }

    @Override
    public boolean hasNext() {
        return next != null;
    }

    @Override
    public FileInfo next() {
        if (next == null) {
            throw new NoSuchElementException("No more files");
        }
        FileInfo current = next;
        advance();
        return current;
    }

    /** Pops entries until a file turns up; a directory pushes its entries, last name first. */
    private void advance() {
        next = null;
        while (next == null && !pending.isEmpty()) {
            Map.Entry<Path, Node> top = pending.pop();
            if (top.getValue() instanceof File file) {
                next = new FileInfo(top.getKey().toString(), file.size());
            } else if (top.getValue() instanceof Directory directory && directory.allows(Permission.READ)) {
                List<String> names = directory.names();
                for (int i = names.size() - 1; i >= 0; i--) {
                    String name = names.get(i);
                    pending.push(Map.entry(top.getKey().child(name), directory.get(name).orElseThrow()));
                }
            }
        }
    }
}
