using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FamilyVault.Files.Data.Migrations.SqlServer
{
    /// <inheritdoc />
    public partial class AddUserSavedStickers : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "HasSeededSavedStickers",
                table: "FamilyMembers",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.CreateTable(
                name: "UserSavedStickers",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    StickerSlug = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: false),
                    CustomFileId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    SavedAt = table.Column<DateTimeOffset>(type: "datetimeoffset", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UserSavedStickers", x => x.Id);
                    table.ForeignKey(
                        name: "FK_UserSavedStickers_FamilyMembers_UserId",
                        column: x => x.UserId,
                        principalTable: "FamilyMembers",
                        principalColumn: "UserId",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_UserSavedStickers_CustomFileId",
                table: "UserSavedStickers",
                column: "CustomFileId");

            migrationBuilder.CreateIndex(
                name: "IX_UserSavedStickers_UserId_StickerSlug",
                table: "UserSavedStickers",
                columns: new[] { "UserId", "StickerSlug" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "UserSavedStickers");

            migrationBuilder.DropColumn(
                name: "HasSeededSavedStickers",
                table: "FamilyMembers");
        }
    }
}
