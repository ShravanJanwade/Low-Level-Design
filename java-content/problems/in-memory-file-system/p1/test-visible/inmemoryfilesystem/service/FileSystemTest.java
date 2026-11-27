package inmemoryfilesystem.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import inmemoryfilesystem.exception.NoSuchPathException;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("FileSystem: directories and files")
class FileSystemTest {
    private final FileSystem fs = new FileSystem();

    @Test
    @DisplayName("a new file system has an empty root")
    void emptyRoot() {
        assertEquals(List.of(), fs.ls("/"));
    }

    @Test
    @DisplayName("mkdir creates a directory that ls shows at the root")
    void mkdirShowsInLs() {
        fs.mkdir("/docs");

        assertEquals(List.of("docs"), fs.ls("/"));
        assertEquals(List.of(), fs.ls("/docs"));
    }

    @Test
    @DisplayName("mkdir creates every missing parent, like mkdir -p")
    void mkdirCreatesParents() {
        fs.mkdir("/docs/drafts/old");

        assertEquals(List.of("drafts"), fs.ls("/docs"));
        assertEquals(List.of("old"), fs.ls("/docs/drafts"));
    }

    @Test
    @DisplayName("ls lists a directory's files and directories together, in name order")
    void lsInNameOrder() {
        fs.mkdir("/docs/beta");
        fs.writeFile("/docs/gamma.txt", "g");
        fs.writeFile("/docs/alpha.txt", "a");

        assertEquals(List.of("alpha.txt", "beta", "gamma.txt"), fs.ls("/docs"));
    }

    @Test
    @DisplayName("a written file can be read back")
    void writeThenRead() {
        fs.mkdir("/docs");

        fs.writeFile("/docs/todo.txt", "buy beans");

        assertEquals("buy beans", fs.readFile("/docs/todo.txt"));
    }

    @Test
    @DisplayName("writing a file again replaces its content")
    void writeReplaces() {
        fs.writeFile("/todo.txt", "buy beans");

        fs.writeFile("/todo.txt", "buy milk");

        assertEquals("buy milk", fs.readFile("/todo.txt"));
    }

    @Test
    @DisplayName("ls of a file lists just that file's name")
    void lsOfAFile() {
        fs.mkdir("/docs");
        fs.writeFile("/docs/todo.txt", "buy beans");

        assertEquals(List.of("todo.txt"), fs.ls("/docs/todo.txt"));
    }

    @Test
    @DisplayName("reading a missing file throws NoSuchPathException")
    void readMissing() {
        fs.mkdir("/docs");

        assertThrows(NoSuchPathException.class, () -> fs.readFile("/docs/missing.txt"));
    }

    @Test
    @DisplayName("writing into a missing directory throws NoSuchPathException and creates nothing")
    void writeIntoMissingDirectory() {
        assertThrows(NoSuchPathException.class, () -> fs.writeFile("/docs/todo.txt", "buy beans"));

        assertEquals(List.of(), fs.ls("/"));
    }
}
