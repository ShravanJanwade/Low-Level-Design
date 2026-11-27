package inmemoryfilesystem.search;

import static inmemoryfilesystem.search.FileFilter.hasExtension;
import static inmemoryfilesystem.search.FileFilter.largerThan;
import static inmemoryfilesystem.search.FileFilter.named;
import static inmemoryfilesystem.search.FileFilter.smallerThan;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("FileFilter")
class FileFilterTest {
    private static final FileInfo ARCHIVE = new FileInfo("/backups/archive.tar.gz", 10);

    @Test
    @DisplayName("the extension is the part of the name after its last dot")
    void extensionAfterLastDot() {
        assertEquals("gz", ARCHIVE.extension());
        assertTrue(hasExtension("gz").matches(ARCHIVE));
        assertFalse(hasExtension("tar.gz").matches(ARCHIVE));
    }

    @Test
    @DisplayName("largerThan and smallerThan both leave out a file of exactly the limit")
    void limitsAreStrict() {
        assertFalse(largerThan(10).matches(ARCHIVE));
        assertFalse(smallerThan(10).matches(ARCHIVE));
        assertTrue(largerThan(9).matches(ARCHIVE));
        assertTrue(smallerThan(11).matches(ARCHIVE));
    }

    @Test
    @DisplayName("and, or and not combine rules into new rules")
    void combinators() {
        FileFilter gz = hasExtension("gz");
        FileFilter tiny = smallerThan(5);

        assertFalse(gz.and(tiny).matches(ARCHIVE));
        assertTrue(gz.or(tiny).matches(ARCHIVE));
        assertTrue(tiny.not().matches(ARCHIVE));
        assertTrue(named("archive.tar.gz").and(tiny.not()).matches(ARCHIVE));
    }
}
