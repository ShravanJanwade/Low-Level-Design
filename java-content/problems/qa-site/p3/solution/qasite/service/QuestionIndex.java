package qasite.service;

import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import qasite.model.Question;
import qasite.model.SortOrder;

/**
 * Every question in the order it was asked, plus an index from each tag to its questions, so a tag
 * search reads only the questions that carry the rarest tag it asks for.
 */
final class QuestionIndex {
    private final Map<String, Question> byId = new LinkedHashMap<>();
    private final Map<String, Set<Question>> byTag = new HashMap<>();

    int size() {
        return byId.size();
    }

    void add(Question question) {
        byId.put(question.id(), question);
        for (String tag : question.tags()) {
            byTag.computeIfAbsent(tag, t -> new LinkedHashSet<>()).add(question);
        }
    }

    Optional<Question> find(String id) {
        return Optional.ofNullable(byId.get(id));
    }

    Collection<Question> all() {
        return Collections.unmodifiableCollection(byId.values());
    }

    /** The questions with every tag (all of them for no tags), sorted by the order, newest first among ties. */
    List<Question> search(Set<String> tags, SortOrder order) {
        List<Question> found = new ArrayList<>(tags.isEmpty() ? byId.values() : withAll(tags));
        Collections.reverse(found);
        found.sort(comparator(order));
        return found;
    }

    private List<Question> withAll(Set<String> tags) {
        Set<Question> rarest = tags.stream()
                .map(tag -> byTag.getOrDefault(tag, Set.of()))
                .min(Comparator.comparingInt(Set::size))
                .orElseThrow();
        return rarest.stream().filter(question -> question.tags().containsAll(tags)).toList();
    }

    private static Comparator<Question> comparator(SortOrder order) {
        return switch (order) {
            case VOTES -> Comparator.comparingInt(Question::score).reversed();
            case NEWEST -> Comparator.comparing(Question::postedAt).reversed();
        };
    }
}
