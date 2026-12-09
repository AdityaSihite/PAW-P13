from sqlalchemy import CheckConstraint, Column, ForeignKey, Integer, Numeric, String
from sqlalchemy.orm import relationship
from app.database import Base


class Kategori(Base):
    __tablename__ = "kategori"

    id = Column(Integer, primary_key=True, index=True)
    nama = Column(String(60), unique=True, nullable=False)

    items = relationship("Item", back_populates="kategori")


class Item(Base):
    __tablename__ = "item"

    id = Column(Integer, primary_key=True, index=True)
    kode_item = Column(String(20), unique=True, nullable=False, index=True)
    nama = Column(String(100), nullable=False)
    harga = Column(Numeric(12, 2), nullable=False)
    stok = Column(Integer, nullable=False, default=0)
    kategori_id = Column(Integer, ForeignKey("kategori.id", ondelete="RESTRICT"), nullable=False)

    kategori = relationship("Kategori", back_populates="items")

    __table_args__ = (
        CheckConstraint("harga >= 0", name="ck_item_harga_non_negatif"),
        CheckConstraint("stok >= 0", name="ck_item_stok_non_negatif"),
    )