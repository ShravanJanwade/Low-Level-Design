package dev.blueprintlld.runner;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

/** Drains a child's output stream on a background thread, keeping at most a fixed number of bytes. */
final class BoundedCapture implements Runnable {
  private final InputStream input;
  private final int limit;
  private final ByteArrayOutputStream kept = new ByteArrayOutputStream();
  private final Thread thread;
  private volatile boolean truncated;

  private BoundedCapture(InputStream input, int limit, String name) {
    this.input = input;
    this.limit = limit;
    this.thread = new Thread(this, name);
    this.thread.setDaemon(true);
  }

  /** Starts draining {@code input}; bytes past {@code limit} are read and dropped. */
  static BoundedCapture start(InputStream input, int limit, String name) {
    BoundedCapture capture = new BoundedCapture(input, limit, name);
    capture.thread.start();
    return capture;
  }

  @Override
  public void run() {
    byte[] buffer = new byte[8192];
    try (input) {
      int read;
      while ((read = input.read(buffer)) != -1) {
        int room = limit - kept.size();
        if (room > 0) {
          kept.write(buffer, 0, Math.min(room, read));
        }
        if (read > room) {
          truncated = true;
        }
      }
    } catch (IOException e) {
      // The stream closes when the child is killed; what was read so far is kept.
    }
  }

  /** Waits up to {@code waitMs} for the stream to end, then returns what was kept as UTF-8. */
  String text(long waitMs) {
    try {
      thread.join(waitMs);
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
    }
    return kept.toString(StandardCharsets.UTF_8);
  }

  /** True when output went past the limit and some was dropped. */
  boolean truncated() {
    return truncated;
  }
}
