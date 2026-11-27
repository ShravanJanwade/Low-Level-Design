import java.util.concurrent.CompletableFuture;

public class Main {
    public static void main(String[] args) {
        CompletableFuture<Integer> price = CompletableFuture.completedFuture(400);
        CompletableFuture<String> label =
                price.thenApply(cents -> cents + 50)
                        .thenCompose(cents -> CompletableFuture.completedFuture("latte " + cents));
        System.out.println(label.join());

        CompletableFuture<Integer> noMilk =
                CompletableFuture.failedFuture(new IllegalStateException("no milk"));
        System.out.println(noMilk.thenApply(cents -> cents + 50).exceptionally(e -> -1).join());
        System.out.println(noMilk.handle((cents, e) -> e.getClass().getSimpleName()).join());
        System.out.println(
                noMilk.thenApply(cents -> cents + 50)
                        .handle((cents, e) -> e.getClass().getSimpleName())
                        .join());
    }
}
