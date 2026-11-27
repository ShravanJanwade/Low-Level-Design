package inmemoryfilesystem.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import inmemoryfilesystem.exception.NoSuchPathException;
import inmemoryfilesystem.exception.NotADirectoryException;
import inmemoryfilesystem.exception.NotAFileException;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("FileSystem: directories and files, hidden cases")
class FileSystemHiddenTest {
    private final FileSystem fs = new FileSystem();

    @Test
    @DisplayName("mkdir of an existing directory keeps everything inside it")
    void mkdirExisting() {
        fs.mkdir("/docs");
        fs.writeFile("/docs/todo.txt", "buy beans");

        fs.mkdir("/docs");

        assertEquals(List.of("todo.txt"), fs.ls("/docs"));
        assertEquals("buy beans", fs.readFile("/docs/todo.txt"));
    }

    @Test
    @DisplayName("mkdir of the root changes nothing")
    void mkdirRoot() {
        fs.mkdir("/");

        assertEquals(List.of(), fs.ls("/"));
    }

    @Test
    @DisplayName("mkdir through a file throws NotADirectoryException")
    void mkdirThroughFile() {
        fs.writeFile("/todo.txt", "buy beans");

        assertThrows(NotADirectoryException.class, () -> fs.mkdir("/todo.txt/old"));
    }

    @Test
    @DisplayName("mkdir onto an existing file throws NotADirectoryException and keeps the file")
    void mkdirOntoFile() {
        fs.writeFile("/todo.txt", "buy beans");

        assertThrows(NotADirectoryException.class, () -> fs.mkdir("/todo.txt"));
        assertEquals("buy beans", fs.readFile("/todo.txt"));
    }

    @Test
    @DisplayName("reading a directory throws NotAFileException")
    void readDirectory() {
        fs.mkdir("/docs");

        assertThrows(NotAFileException.class, () -> fs.readFile("/docs"));
    }

    @Test
    @DisplayName("writing onto a directory throws NotAFileException, and the directory survives")
    void writeOntoDirectory() {
        fs.mkdir("/docs/drafts");

        assertThrows(NotAFileException.class, () -> fs.writeFile("/docs", "oops"));
        assertEquals(List.of("drafts"), fs.ls("/docs"));
    }

    @Test
    @DisplayName("writing at the root throws NotAFileException")
    void writeAtRoot() {
        assertThrows(NotAFileException.class, () -> fs.writeFile("/", "oops"));
    }

    @Test
    @DisplayName("ls of a missing path throws NoSuchPathException")
    void lsMissing() {
        assertThrows(NoSuchPathException.class, () -> fs.ls("/nowhere"));
    }

    @Test
    @DisplayName("a path that runs through a file throws NotADirectoryException")
    void pathThroughFile() {
        fs.writeFile("/todo.txt", "buy beans");

        assertThrows(NotADirectoryException.class, () -> fs.readFile("/todo.txt/more"));
        assertThrows(NotADirectoryException.class, () -> fs.ls("/todo.txt/more"));
    }

    @Test
    @DisplayName("writing into a file's path throws NotADirectoryException")
    void writeIntoFile() {
        fs.writeFile("/todo.txt", "buy beans");

        assertThrows(NotADirectoryException.class, () -> fs.writeFile("/todo.txt/more.txt", "milk"));
    }

    @Test
    @DisplayName("ls sorts names with String.compareTo, so capital letters come first")
    void lsSortsByCompareTo() {
        fs.writeFile("/b.txt", "");
        fs.writeFile("/a.txt", "");
        fs.writeFile("/B.txt", "");
        fs.writeFile("/A.txt", "");

        assertEquals(List.of("A.txt", "B.txt", "a.txt", "b.txt"), fs.ls("/"));
    }

    @Test
    @DisplayName("an empty file can be written and read back")
    void emptyFile() {
        fs.writeFile("/empty.txt", "");

        assertEquals("", fs.readFile("/empty.txt"));
    }

    @Test
    @DisplayName("changing the list that ls returned does not change the file system")
    void lsReturnsACopy() {
        fs.mkdir("/docs");
        List<String> names = fs.ls("/");

        try {
            names.clear();
        } catch (UnsupportedOperationException expected) {
            // An unmodifiable list is fine too.
        }

        assertEquals(List.of("docs"), fs.ls("/"));
    }

    @Test
    @DisplayName("the same name can live in two directories")
    void sameNameTwice() {
        fs.mkdir("/a");
        fs.mkdir("/b");
        fs.writeFile("/a/todo.txt", "one");
        fs.writeFile("/b/todo.txt", "two");

        assertEquals("one", fs.readFile("/a/todo.txt"));
        assertEquals("two", fs.readFile("/b/todo.txt"));
    }

    @Test
    @DisplayName("a path must start with a slash")
    void relativePath() {
        assertThrows(IllegalArgumentException.class, () -> fs.mkdir("docs"));
        assertThrows(IllegalArgumentException.class, () -> fs.ls(""));
    }

    @Test
    @DisplayName("an empty name between slashes, or after a trailing slash, is rejected")
    void emptyName() {
        assertThrows(IllegalArgumentException.class, () -> fs.mkdir("/docs//old"));
        assertThrows(IllegalArgumentException.class, () -> fs.mkdir("/docs/"));
    }

    @Test
    @DisplayName("dot and dot-dot are not valid names")
    void dotNames() {
        fs.mkdir("/docs");

        assertThrows(IllegalArgumentException.class, () -> fs.ls("/docs/."));
        assertThrows(IllegalArgumentException.class, () -> fs.ls("/docs/.."));
    }

    @Test
    @DisplayName("a rejected path creates nothing, not even the valid directories before it")
    void rejectedPathCreatesNothing() {
        assertThrows(IllegalArgumentException.class, () -> fs.mkdir("/docs/drafts//old"));

        assertEquals(List.of(), fs.ls("/"));
    }

    @Test
    @DisplayName("a null path or null content fails fast with NullPointerException")
    void nulls() {
        assertThrows(NullPointerException.class, () -> fs.mkdir(null));
        assertThrows(NullPointerException.class, () -> fs.writeFile("/todo.txt", null));
        assertEquals(List.of(), fs.ls("/"));
    }
}
