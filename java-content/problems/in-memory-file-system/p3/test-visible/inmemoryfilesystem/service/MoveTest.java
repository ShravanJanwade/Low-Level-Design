package inmemoryfilesystem.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import inmemoryfilesystem.exception.NoSuchPathException;
import inmemoryfilesystem.exception.PathAlreadyExistsException;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("FileSystem: move and rename")
class MoveTest {
    private final FileSystem fs = new FileSystem();

    @BeforeEach
    void buildTree() {
        fs.mkdir("/docs/drafts");
        fs.mkdir("/archive");
        fs.writeFile("/docs/todo.txt", "buy beans");
        fs.writeFile("/docs/drafts/plan.md", "open a second cafe");
    }

    @Test
    @DisplayName("move puts a file at its new path and takes it away from the old one")
    void moveFile() {
        fs.move("/docs/todo.txt", "/archive/todo.txt");

        assertEquals("buy beans", fs.readFile("/archive/todo.txt"));
        assertThrows(NoSuchPathException.class, () -> fs.readFile("/docs/todo.txt"));
    }

    @Test
    @DisplayName("move takes a directory with everything inside it")
    void moveDirectory() {
        fs.move("/docs", "/archive/docs");

        assertEquals(List.of("archive"), fs.ls("/"));
        assertEquals(List.of("drafts", "todo.txt"), fs.ls("/archive/docs"));
        assertEquals("open a second cafe", fs.readFile("/archive/docs/drafts/plan.md"));
    }

    @Test
    @DisplayName("move can change a file's directory and its name in one step")
    void moveAndRename() {
        fs.move("/docs/drafts/plan.md", "/docs/plan-2027.md");

        assertEquals(List.of("drafts", "plan-2027.md", "todo.txt"), fs.ls("/docs"));
        assertEquals(List.of(), fs.ls("/docs/drafts"));
    }

    @Test
    @DisplayName("rename keeps an entry in its directory under a new name")
    void rename() {
        fs.rename("/docs/drafts", "old-drafts");

        assertEquals(List.of("old-drafts", "todo.txt"), fs.ls("/docs"));
        assertEquals("open a second cafe", fs.readFile("/docs/old-drafts/plan.md"));
    }

    @Test
    @DisplayName("moving onto a name that is taken throws PathAlreadyExistsException and moves nothing")
    void moveOntoTakenName() {
        fs.writeFile("/archive/todo.txt", "old list");

        assertThrows(PathAlreadyExistsException.class, () -> fs.move("/docs/todo.txt", "/archive/todo.txt"));
        assertEquals("buy beans", fs.readFile("/docs/todo.txt"));
        assertEquals("old list", fs.readFile("/archive/todo.txt"));
    }

    @Test
    @DisplayName("a directory cannot be moved inside itself")
    void moveIntoItself() {
        assertThrows(IllegalArgumentException.class, () -> fs.move("/docs", "/docs/drafts/docs"));
        assertEquals(List.of("archive", "docs"), fs.ls("/"));
    }
}
