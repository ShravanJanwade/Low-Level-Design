package dev.blueprintlld.runner;

import dev.blueprintlld.sandbox.Json;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.attribute.PosixFilePermissions;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Lays out one run's temporary folder: sources by role, job.json and a writable out folder. */
final class WorkFolder {
  private WorkFolder() {}

  /** Creates the folder under {@code root} and writes everything the child JVM reads. */
  static Path prepare(Path root, RunRequest request) throws IOException {
    Files.createDirectories(root);
    Path work = Files.createTempDirectory(root, "run-");
    permit(work, "rwxr-xr-x");
    List<Map<String, Object>> sources = new ArrayList<>();
    for (RunRequest.SourceFile file : request.compiledFiles()) {
      String relative = "src/" + file.role().apiName() + "/" + file.path();
      Path target = work.resolve(relative);
      Files.createDirectories(target.getParent());
      Files.writeString(target, file.source(), StandardCharsets.UTF_8);
      sources.add(source(file, relative));
    }
    Path out = work.resolve("out");
    for (Path dir : List.of(out, out.resolve("classes"), out.resolve("tmp"))) {
      Files.createDirectories(dir);
      permit(dir, "rwxrwxrwx");
    }
    Files.writeString(work.resolve("job.json"), Json.write(job(request, sources)), StandardCharsets.UTF_8);
    return work;
  }

  private static Map<String, Object> source(RunRequest.SourceFile file, String relative) {
    Map<String, Object> source = new LinkedHashMap<>();
    source.put("path", file.path());
    source.put("role", file.role().apiName());
    source.put("file", relative);
    return source;
  }

  private static Map<String, Object> job(RunRequest request, List<Map<String, Object>> sources) {
    Map<String, Object> job = new LinkedHashMap<>();
    job.put("mode", request.mode().apiName());
    job.put("release", request.release());
    job.put("mainClass", request.mainClass());
    job.put("sources", sources);
    job.put("runRoles", request.mode().runRoles().stream().map(RunRequest.Role::apiName).toList());
    if (request.repeat() != null) {
      Map<String, Object> repeat = new LinkedHashMap<>();
      repeat.put("tag", request.repeat().tag());
      repeat.put("runs", request.repeat().runs());
      job.put("repeat", repeat);
    } else {
      job.put("repeat", null);
    }
    return job;
  }

  /** Sets POSIX permissions exactly (not masked by umask); a no-op on Windows. */
  private static void permit(Path path, String permissions) throws IOException {
    try {
      Files.setPosixFilePermissions(path, PosixFilePermissions.fromString(permissions));
    } catch (UnsupportedOperationException e) {
      // Windows file systems have no POSIX permissions; local runs use the current user anyway.
    }
  }
}
