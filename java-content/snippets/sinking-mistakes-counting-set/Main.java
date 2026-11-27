import java.util.Collection;
import java.util.HashSet;
import java.util.List;

public class Main {
    /** Extends HashSet only to reuse it, and counts every tag ever added. */
    static class CountingSet extends HashSet<String> {
        int added = 0;

        @Override
        public boolean add(String tag) {
            added++;
            return super.add(tag);
        }

        @Override
        public boolean addAll(Collection<? extends String> tags) {
            added += tags.size();
            return super.addAll(tags);
        }
    }

    public static void main(String[] args) {
        CountingSet tags = new CountingSet();
        tags.addAll(List.of("urgent", "home", "work"));
        System.out.println(tags.added);
        System.out.println(tags.size());
    }
}
