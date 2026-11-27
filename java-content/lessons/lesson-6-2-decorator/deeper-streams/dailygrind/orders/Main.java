package dailygrind.orders;

import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStreamWriter;
import java.io.Writer;
import java.nio.charset.StandardCharsets;
import java.util.zip.GZIPInputStream;
import java.util.zip.GZIPOutputStream;

/** Saves the order log through a compressing layer, then reads it back through four layers. */
public class Main {
    public static void main(String[] args) throws IOException {
        ByteArrayOutputStream storage = new ByteArrayOutputStream();
        try (Writer out = new OutputStreamWriter(new GZIPOutputStream(storage), StandardCharsets.UTF_8)) {
            out.write("latte,450\n");
            out.write("espresso,300\n");
        }

        InputStream saved = new ByteArrayInputStream(storage.toByteArray());
        try (BufferedReader in = new BufferedReader(
                new InputStreamReader(new GZIPInputStream(saved), StandardCharsets.UTF_8))) {
            String line;
            while ((line = in.readLine()) != null) {
                System.out.println("read back: " + line);
            }
        }
    }
}
