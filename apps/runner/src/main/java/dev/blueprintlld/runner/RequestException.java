package dev.blueprintlld.runner;

/** A request the runner refuses, with the HTTP status to answer with. */
final class RequestException extends Exception {
  private static final long serialVersionUID = 1L;

  private final int status;

  RequestException(int status, String message) {
    super(message);
    this.status = status;
  }

  /** 400 for invalid requests, 413 for requests over a size limit. */
  int status() {
    return status;
  }
}
