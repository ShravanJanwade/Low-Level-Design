package dailygrind.downloads;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.concurrent.Semaphore;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DownloaderDesignTest {
    @Test
    @DisplayName("PhotoDownloader limits downloads with a java.util.concurrent.Semaphore")
    void usesSemaphore() {
        boolean hasSemaphore =
                Arrays.stream(PhotoDownloader.class.getDeclaredFields())
                        .anyMatch(field -> field.getType() == Semaphore.class);
        assertTrue(hasSemaphore, "Give PhotoDownloader a Semaphore field with one permit per slot");
    }

    @Test
    @DisplayName("PhotoDownloader keeps every field private and final")
    void fieldsArePrivateAndFinal() {
        for (Field field : PhotoDownloader.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            assertTrue(Modifier.isPrivate(modifiers), field.getName() + " should be private");
            assertTrue(Modifier.isFinal(modifiers), field.getName() + " should be final");
        }
    }
}
