package dev.blueprintlld.sandbox;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Stream;

/** File helpers for temporary work folders. */
public final class WorkFiles {
  private static final int DELETE_ATTEMPTS = 5;
  private static final long RETRY_PAUSE_MS = 100;

  private WorkFiles() {}

  /**
   * Deletes a folder and everything in it. Retries briefly, because on Windows a process that was
   * just killed can hold file handles for a moment. Returns false if something could not be deleted.
   */
  public static boolean deleteRecursively(Path root) {
    for (int attempt = 1; attempt <= DELETE_ATTEMPTS; attempt++) {
      if (tryDelete(root)) {
        return true;
      }
      pause();
    }
    return !Files.exists(root);
  }

  private static boolean tryDelete(Path root) {
    if (!Files.exists(root)) {
      return true;
    }
    try (Stream<Path> walk = Files.walk(root)) {
      List<Path> paths = walk.sorted(Comparator.reverseOrder()).toList();
      boolean all = true;
      for (Path path : paths) {
        try {
          Files.deleteIfExists(path);
        } catch (IOException e) {
          all = false;
        }
      }
      return all && !Files.exists(root);
    } catch (IOException | RuntimeException e) {
      return false;
    }
  }

  private static void pause() {
    try {
      Thread.sleep(RETRY_PAUSE_MS);
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
    }
  }
}
