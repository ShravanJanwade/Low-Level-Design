package dev.blueprintlld.sandbox.analysis;

import dev.blueprintlld.sandbox.Json;
import java.io.BufferedReader;
import java.io.FileDescriptor;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * The long-lived child JVM behind {@code /analysis}: it reads one JSON request per line on stdin
 * and writes one JSON response per line on stdout. It never runs learner code, only javac's parser
 * and type checker, and it exits when stdin closes, which happens when the service stops it.
 */
public final class AnalysisWorker {
  private AnalysisWorker() {}

  /** Serves requests until stdin closes. */
  public static void main(String[] args) throws IOException {
    PrintStream out = new PrintStream(new FileOutputStream(FileDescriptor.out), true, StandardCharsets.UTF_8);
    System.setOut(System.err);
    String classpath = System.getProperty("analysis.classpath", System.getProperty("java.class.path"));
    try (Analysis analysis = new Analysis(classpath)) {
      try {
        analysis.warmUp();
      } catch (RuntimeException e) {
        System.err.println("Analysis warm-up failed: " + e);
      }
      out.println(Json.write(Map.of("status", "ready")));
      BufferedReader in = new BufferedReader(new InputStreamReader(System.in, StandardCharsets.UTF_8));
      String line;
      while ((line = in.readLine()) != null) {
        if (line.isBlank()) {
          continue;
        }
        Map<String, Object> response;
        try {
          response = analysis.handle(Json.asObject(Json.parse(line), "The request"));
        } catch (IllegalArgumentException e) {
          response = new LinkedHashMap<>();
          response.put("status", "error");
          response.put("error", "The request is not valid JSON: " + e.getMessage());
        } catch (OutOfMemoryError e) {
          out.println(Json.write(Map.of("status", "error", "error", "The analysis ran out of memory.")));
          System.exit(3);
          return;
        }
        out.println(Json.write(response));
      }
    }
  }
}
