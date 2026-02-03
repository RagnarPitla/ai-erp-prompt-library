import { Role } from "../types";
import { RoleIcon } from "./RoleIcon";
import { useNavigate } from "react-router-dom";

interface RoleTileProps {
  role: Role;
}

export function RoleTile({ role }: RoleTileProps) {
  const navigate = useNavigate();

  const handleClick = () => {
    console.log('[RoleTile] Clicked on role:', role.name, 'ID:', role.id);
    console.log('[RoleTile] Navigating to:', `/role/${role.id}`);
    try {
      navigate(`/role/${role.id}`);
      console.log('[RoleTile] Navigation call completed');
    } catch (error) {
      console.error('[RoleTile] Navigation error:', error);
    }
  };

  // Generate a lighter shade for gradient end
  const lightenColor = (hex: string, percent: number) => {
    const num = parseInt(hex.replace("#", ""), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = ((num >> 8) & 0x00ff) + amt;
    const B = (num & 0x0000ff) + amt;
    return (
      "#" +
      (
        0x1000000 +
        (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
        (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
        (B < 255 ? (B < 1 ? 0 : B) : 255)
      )
        .toString(16)
        .slice(1)
    );
  };

  const gradientStyle = {
    background: `linear-gradient(135deg, ${role.color} 0%, ${lightenColor(
      role.color,
      25
    )} 100%)`,
  };

  return (
    <div className="role-tile" onClick={handleClick}>
      <div className="role-tile-header" style={gradientStyle}>
        <RoleIcon icon={role.icon} size={20} color="white" />
      </div>
      <div className="role-tile-content">
        <h3 className="role-tile-title">{role.name}</h3>
        <p className="role-tile-description">{role.description}</p>
      </div>
    </div>
  );
}
