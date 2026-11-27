package inmemoryfilesystem.service;

import java.util.List;

/** An in-memory tree of directories and files, addressed by absolute paths such as /docs/todo.txt. */
public final class FileSystem {

    /** Creates the directory and any missing parents, like mkdir -p. An existing one stays as it is. */
    public void mkdir(String path) {
        throw new UnsupportedOperationException("Part 1: create the directory and any missing parents");
    }

    /** The names in a directory, in name order; for a file, just its own name. */
    public List<String> ls(String path) {
        throw new UnsupportedOperationException("Part 1: list the directory's names in name order");
    }

    /** Creates the file or replaces its content. The directory it goes in must already exist. */
    public void writeFile(String path, String content) {
        throw new UnsupportedOperationException("Part 1: create the file or replace its content");
    }

    /** The whole content of a file. */
    public String readFile(String path) {
        throw new UnsupportedOperationException("Part 1: return the file's content");
    }
}
