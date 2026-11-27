package dev.blueprintlld.runner;

/** The sandbox and request limits documented in API.md. */
final class Limits {
  static final int MAX_FILES = 100;
  static final int MAX_FILE_BYTES = 256 * 1024;
  static final int MAX_TOTAL_SOURCE_BYTES = 1024 * 1024;
  static final int MAX_OUTPUT_BYTES = 64 * 1024;
  static final int MAX_BODY_BYTES = 4 * 1024 * 1024;
  static final int MAX_FORMAT_BODY_BYTES = 1024 * 1024;
  static final int MEMORY_MB = 512;
  static final int MAX_REPEAT_RUNS = 100;
  static final long QUEUE_WAIT_SECONDS = 20;
  static final long REPEAT_TIMEOUT_FACTOR = 3;
  static final long OUTPUT_DRAIN_MS = 2_000;

  private Limits() {}
}
