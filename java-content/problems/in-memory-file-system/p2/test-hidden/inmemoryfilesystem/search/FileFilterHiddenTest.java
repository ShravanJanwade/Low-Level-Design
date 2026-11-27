package inmemoryfilesystem.search;

import static inmemoryfilesystem.search.FileFilter.hasExtension;
import static inmemoryfilesystem.search.FileFilter.largerThan;
import static inmemoryfilesystem.search.FileFilter.named;
import static inmemoryfilesystem.search.FileFilter.smallerThan;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("FileFilter, hidden cases")
class FileFilterHiddenTest {
    @Test
    @DisplayName("a name without a dot has no extension")
    void noDot() {
        assertEquals("", file("/music/readme").extension());
    }

    @Test
    @DisplayName("a dotfile such as .bashrc has no extension")
    void dotfile() {
        assertEquals("", file("/home/.bashrc").extension());
    }

    @Test
    @DisplayName("a name that ends in a dot has an empty extension")
    void trailingDot() {
        assertEquals("", file("/docs/notes.").extension());
    }

    @Test
    @DisplayName("hasExtension with an empty string finds the files that have no extension")
    void emptyExtension() {
        assertTrue(hasExtension("").matches(file("/music/readme")));
        assertFalse(hasExtension("").matches(file("/docs/todo.txt")));
    }

    @Test
    @DisplayName("extensions match case-sensitively")
    void caseSensitive() {
        assertFalse(hasExtension("jpg").matches(file("/photos/BEACH.JPG")));
        assertTrue(hasExtension("JPG").matches(file("/photos/BEACH.JPG")));
    }

    @Test
    @DisplayName("an extension is given without its dot")
    void extensionWithDot() {
        assertThrows(IllegalArgumentException.class, () -> hasExtension(".txt"));
    }

    @Test
    @DisplayName("named matches the whole name, not part of it or the directories above it")
    void wholeName() {
        assertFalse(named("todo").matches(file("/docs/todo.txt")));
        assertFalse(named("docs").matches(file("/docs/todo.txt")));
        assertTrue(named("todo.txt").matches(file("/docs/todo.txt")));
    }

    @Test
    @DisplayName("size limits cannot be negative")
    void negativeLimits() {
        assertThrows(IllegalArgumentException.class, () -> largerThan(-1));
        assertThrows(IllegalArgumentException.class, () -> smallerThan(-1));
    }

    @Test
    @DisplayName("null names, extensions and rules fail fast with NullPointerException")
    void nulls() {
        FileFilter any = file -> true;

        assertThrows(NullPointerException.class, () -> named(null));
        assertThrows(NullPointerException.class, () -> hasExtension(null));
        assertThrows(NullPointerException.class, () -> any.and(null));
        assertThrows(NullPointerException.class, () -> any.or(null));
    }

    private static FileInfo file(String path) {
        return new FileInfo(path, 1);
    }
}
