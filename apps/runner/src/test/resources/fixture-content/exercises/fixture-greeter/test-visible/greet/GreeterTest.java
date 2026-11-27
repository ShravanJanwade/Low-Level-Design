package greet;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class GreeterTest {
  @Test
  @DisplayName("greets by name")
  void greets() {
    assertEquals("Hello, Ada!", new Greeter().greet("Ada"));
  }
}
