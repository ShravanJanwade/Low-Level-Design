package librarymanagement.repository;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import librarymanagement.model.Member;

/** Members in a map. Leave this file as it is. */
public final class InMemoryMemberRepository implements MemberRepository {
    private final Map<String, Member> members = new HashMap<>();

    @Override
    public void save(Member member) {
        Objects.requireNonNull(member, "member");
        members.put(member.id(), member);
    }

    @Override
    public Optional<Member> findById(String id) {
        return Optional.ofNullable(members.get(id));
    }
}
