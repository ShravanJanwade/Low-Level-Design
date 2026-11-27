package librarymanagement.repository;

import java.util.Optional;
import librarymanagement.model.Member;

/** Where the library keeps its members. Leave this file as it is. */
public interface MemberRepository {
    /** Stores the member, replacing any member with the same id. */
    void save(Member member);

    Optional<Member> findById(String id);
}
