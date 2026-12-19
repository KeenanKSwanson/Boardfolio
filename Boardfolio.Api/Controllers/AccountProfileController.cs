using Boardfolio.Api.Contracts.Responses;
using Boardfolio.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace Boardfolio.Api.Controllers;

[ApiController]
[Authorize(Policy = "Account")]
[ProducesResponseType(StatusCodes.Status401Unauthorized)]
[Route("api/me")]
public class AccountProfileController(UserManager<ApplicationUser> users) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType(typeof(AccountProfileResponse), StatusCodes.Status200OK)]
    public async Task<ActionResult<AccountProfileResponse>> Get()
    {
        var user = await users.GetUserAsync(User);
        return user?.Email is null
            ? Unauthorized()
            : Ok(new AccountProfileResponse(user.Id, user.Email));
    }
}
