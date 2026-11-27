package inmemoryfilesystem.service;

import static inmemoryfilesystem.search.FileFilter.named;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import inmemoryfilesystem.exception.NoSuchPathException;
import inmemoryfilesystem.exception.NotADirectoryException;
import inmemoryfilesystem.exception.PathAlreadyExistsException;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("FileSystem: move and rename, hidden cases")
class MoveHiddenTest {
    private final FileSystem fs = new FileSystem();

    @BeforeEach
    void buildTree() {
        fs.mkdir("/docs/drafts");
        fs.mkdir("/archive");
        fs.writeFile("/docs/todo.txt", "buy beans");
        fs.writeFile("/docs/drafts/plan.md", "open a second cafe");
    }

    @Test
    @DisplayName("renaming onto a name that is taken throws PathAlreadyExistsException")
    void renameOntoTakenName() {
        assertThrows(PathAlreadyExistsException.class, () -> fs.rename("/docs/todo.txt", "drafts"));
        assertEquals(List.of("drafts", "todo.txt"), fs.ls("/docs"));
    }

    @Test
    @DisplayName("a new name with a slash, an empty name, or a dot name is rejected")
    void badNewNames() {
        assertThrows(IllegalArgumentException.class, () -> fs.rename("/docs/todo.txt", "a/b"));
        assertThrows(IllegalArgumentException.class, () -> fs.rename("/docs/todo.txt", ""));
        assertThrows(IllegalArgumentException.class, () -> fs.rename("/docs/todo.txt", ".."));
        assertEquals("buy beans", fs.readFile("/docs/todo.txt"));
    }

    @Test
    @DisplayName("the root cannot be moved or renamed")
    void rootStays() {
        assertThrows(IllegalArgumentException.class, () -> fs.move("/", "/archive/root"));
        assertThrows(IllegalArgumentException.class, () -> fs.rename("/", "top"));
    }

    @Test
    @DisplayName("moving onto the root throws PathAlreadyExistsException")
    void moveOntoRoot() {
        assertThrows(PathAlreadyExistsException.class, () -> fs.move("/docs", "/"));
    }

    @Test
    @DisplayName("an entry cannot be moved onto itself")
    void moveOntoItself() {
        assertThrows(IllegalArgumentException.class, () -> fs.move("/docs/todo.txt", "/docs/todo.txt"));
        assertEquals("buy beans", fs.readFile("/docs/todo.txt"));
    }

    @Test
    @DisplayName("moving a missing entry throws NoSuchPathException")
    void moveMissing() {
        assertThrows(NoSuchPathException.class, () -> fs.move("/docs/missing.txt", "/archive/missing.txt"));
    }

    @Test
    @DisplayName("moving into a missing directory throws NoSuchPathException, and nothing moves")
    void moveIntoMissingDirectory() {
        assertThrows(NoSuchPathException.class, () -> fs.move("/docs/todo.txt", "/nowhere/todo.txt"));
        assertEquals("buy beans", fs.readFile("/docs/todo.txt"));
    }

    @Test
    @DisplayName("moving under a file throws NotADirectoryException")
    void moveUnderFile() {
        assertThrows(NotADirectoryException.class, () -> fs.move("/docs/drafts", "/docs/todo.txt/drafts"));
        assertEquals(List.of("drafts", "todo.txt"), fs.ls("/docs"));
    }

    @Test
    @DisplayName("a moved directory works at its new path for ls, find and write")
    void movedDirectoryWorks() {
        fs.move("/docs/drafts", "/archive/drafts");

        fs.writeFile("/archive/drafts/todo.txt", "buy cups");

        assertEquals(List.of("plan.md", "todo.txt"), fs.ls("/archive/drafts"));
        assertEquals(List.of("/archive/drafts/todo.txt", "/docs/todo.txt"), fs.find("/", named("todo.txt")));
    }

    @Test
    @DisplayName("after a move, the old name is free for a new entry")
    void oldNameIsFree() {
        fs.move("/docs/todo.txt", "/archive/todo.txt");

        fs.writeFile("/docs/todo.txt", "a new list");

        assertEquals("a new list", fs.readFile("/docs/todo.txt"));
        assertEquals("buy beans", fs.readFile("/archive/todo.txt"));
    }

    @Test
    @DisplayName("names are case-sensitive, so a rename may change only the case")
    void renameChangesCase() {
        fs.rename("/docs/todo.txt", "TODO.txt");

        assertEquals(List.of("TODO.txt", "drafts"), fs.ls("/docs"));
    }

    @Test
    @DisplayName("a null source, target or new name fails fast with NullPointerException")
    void nulls() {
        assertThrows(NullPointerException.class, () -> fs.move(null, "/archive/x"));
        assertThrows(NullPointerException.class, () -> fs.move("/docs/todo.txt", null));
        assertThrows(NullPointerException.class, () -> fs.rename("/docs/todo.txt", null));
        assertEquals("buy beans", fs.readFile("/docs/todo.txt"));
    }
}
