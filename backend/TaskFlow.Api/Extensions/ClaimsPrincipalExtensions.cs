using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace TaskFlow.Api.Extensions;

public static class ClaimsPrincipalExtensions
{
    public static int GetUserId(this ClaimsPrincipal principal)
    {
        var subClaim = principal.FindFirst(JwtRegisteredClaimNames.Sub)
            ?? principal.FindFirst(ClaimTypes.NameIdentifier);

        if (subClaim is null || !int.TryParse(subClaim.Value, out var userId))
        {
            throw new UnauthorizedAccessException("The request is missing a valid user identifier.");
        }

        return userId;
    }
}
