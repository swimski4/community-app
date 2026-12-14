// Supabase 로그인 에러를 쉬운 한국어로 바꿉니다.
type AuthLikeError = { code?: string; message?: string } | null | undefined;

export function toKoreanAuthError(error: AuthLikeError): string {
  switch (error?.code) {
    case "invalid_credentials":
      return "이메일 또는 비밀번호가 맞지 않아요.";
    case "email_not_confirmed":
      return "이메일 인증이 아직 안 됐어요. 메일함의 인증 링크를 눌러 주세요.";
    case "user_already_exists":
    case "email_exists":
      return "이미 가입된 이메일이에요. 로그인해 주세요.";
    case "weak_password":
      return "비밀번호가 너무 쉬워요. 더 길고 복잡하게 만들어 주세요.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "요청이 너무 많아요. 잠시 후 다시 시도해 주세요.";
    case "signup_disabled":
      return "지금은 회원가입을 받지 않고 있어요.";
    case "email_address_not_authorized":
      return "지금은 이 이메일로 인증 메일을 보낼 수 없어요. (Supabase 기본 메일은 팀원 주소로만 발송돼요. 관리자에게 알려 주세요.)";
    case "validation_failed":
      return "입력한 내용을 다시 확인해 주세요.";
  }
  if (error?.message?.includes("Database error")) {
    return "가입 중 문제가 생겼어요. 이미 쓰는 닉네임일 수 있으니 다른 닉네임으로 해 보세요.";
  }
  return "문제가 생겼어요. 잠시 후 다시 시도해 주세요.";
}
