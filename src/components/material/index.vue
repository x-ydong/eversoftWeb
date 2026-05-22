<template>
  <!-- 选择物料 -->
  <div class="material">
    <el-row class="main" :class="multiple ? 'h60' : 'h100'">
      <el-col :span="3" class="left" v-if="this.Range !== 'DeviceMaterial'">
        <div class="panel">
          <el-tree
            ref="tree"
            :data="treeData"
            node-key="id"
            :props="defaultProps"
            show-checkbox
            highlight-current
            @node-click="handleNodeClick"
          />
        </div>
      </el-col>
      <el-col :span="21" class="right">
        <div class="panel">
          <div class="search">
            <div class="label">物料列表</div>
            <el-select
              style="width: 120px"
              v-model="query.brandId"
              clearable
              placeholder="品牌"
            >
              <el-option
                v-for="item in brandOptions"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              >
              </el-option>
            </el-select>
            <el-input
              v-model.trim="query.measurement"
              placeholder="规格"
              class="input-with-select"
              clearable
              style="width: 120px"
              @keyup.enter.native="search"
            />
            <el-input
              v-model.trim="query.weight"
              placeholder="克重"
              class="input-with-select"
              clearable
              oninput='value = (value.match(/^[0-9]+(\.[0-9]{0,2})?/g) ?? [""])[0]'
              style="width: 120px"
              @keyup.enter.native="search"
            />
            <el-input
              v-model.trim="query.blurry"
              placeholder="请输入内容"
              class="input-with-select"
              clearable
              style="width: 180px"
              @keyup.enter.native="search"
            >
              <el-button slot="append" icon="el-icon-search" @click="search" />
            </el-input>
            <el-button
              icon="el-icon-refresh"
              class="refresh"
              type="info"
              size="mini"
              plain
              @click="refresh"
            />
            <el-button type="info" plain size="mini" @click="crud.toAdd"
              >新增物料</el-button
            >
            <el-button type="info" plain size="mini" @click="columnConfig"
              >编辑列</el-button
            >
          </div>
          <el-table
            ref="materialTable"
            v-loading="loading"
            :default-sort="{}"
            :header-cell-style="{
              backgroundColor: '#ececec',
              borderRight: '1px solid #ccc',
            }"
            :header-row-style="{ backgroundColor: '#ececec' }"
            :data="tabelData"
            style="width: 100%"
            height="83%"
            border
            @select="rowSelect"
            @select-all="selectAll"
            @row-dblclick="handleRowDblClick"
          >
            <el-table-column type="selection" />
            <template v-for="(item, index) in tableColumn">
              <el-table-column
                v-if="item.visible"
                :label="item.label"
                :key="index"
                :prop="item.fieldName"
                :width="item.width"
              >
                <template slot-scope="scope">
                  <el-tooltip
                    v-if="item.fieldName === 'name'"
                    placement="top"
                    effect="dark"
                    :content="scope.row.name"
                  >
                    <span>
                      {{ scope.row.name }}
                    </span>
                  </el-tooltip>

                  <span
                    v-else-if="
                      !(workType == 'pricing') && item.fieldName === 'weight'
                    "
                    >{{ scope.row[scope.column.property] }}</span
                  >

                  <span v-else>{{ scope.row[scope.column.property] }}</span>
                </template>
              </el-table-column>
            </template>

            <el-table-column fixed="right" width="80" align="center">
              <template slot="header">
                <span>操作</span>
              </template>

              <template slot-scope="scope">
                <el-button
                  type="text"
                  size="small"
                  @click="handleClickCopy(scope.row, crud)"
                  >复制</el-button
                >
              </template>
            </el-table-column>
          </el-table>
          <el-pagination
            :current-page="query.current"
            :page-sizes="[10, 20, 30, 40, 50, 100, 500]"
            :page-size="query.size"
            layout="total, sizes, prev, pager, next"
            :total="query.total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-col>
    </el-row>

    <div v-if="multiple" class="block">
      <el-row class="select-list">
        <el-col class="txt" :span="1">
          <div>
            <div>选中列表</div>
          </div>
        </el-col>
        <el-col :span="23">
          <el-table
            class="selected-table"
            :data="selectedList"
            :header-cell-style="{
              backgroundColor: '#ececec',
              borderRight: '1px solid #ccc',
            }"
            :header-row-style="{ backgroundColor: '#ececec' }"
            height="220"
            style="width: 100%"
            border
          >
            <el-table-column align="center" label="物品编号" prop="code" />
            <el-table-column align="center" label="物品名称" prop="name" />
            <el-table-column label="规格" align="right" prop="size" />
            <el-table-column label="克重" prop="weight" />
            <el-table-column align="center" label="单位" prop="unit" />
            <el-table-column align="center" label="删除" width="50" prop="code">
              <template slot-scope="scope">
                <span @click="cancel(scope)">❌</span>
              </template>
            </el-table-column>
          </el-table>
        </el-col>
      </el-row>
      <div class="bottom">
        <el-button type="info" plain size="mini" @click="exit">取消</el-button>
        <el-button type="info" plain size="mini" @click="submit"
          >确定</el-button
        >
      </div>
    </div>
    <!-- 表单 -->
    <!--表单渲染-->
    <eForm
      ref="materialform"
      :brands="brands"
      :warehouse="warehouse"
      :location="location"
      :sys-material-types="sysMaterialTypes"
      :levels="levels"
      :isModleAdd="isModleAdd"
    />
  </div>
</template>

<script>
import ColumnEditor from "@/components/ColumnEditor";
import CRUD, { presenter, header } from "@crud/crud";
import request from "@/utils/request";
import { queryLocationListByWarehouseId } from "@/api/logistics/manage";
import { queryCorrugated, getWarehouse } from "@/api/base/dict";
import qs from "qs";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import crudMat, { getMatTypeTree } from "@/api/base/materialType";
import crudMaterial from "@/api/base/material";
import EnumInterface from "@/api/enum";
import bus from "@/utils/bus";
import eForm from "@/views/base/material/module/form";
import { findConfig } from "@/utils/configuration.js";
import ColumnConfig from "@/components/ColumnConfig";
import { iframeLocation } from "@/utils/index.js";
export default {
  name: "Material",
  components: { Treeselect, eForm, ColumnEditor },
  cruds() {
    return CRUD({
      title: "物料",
      url: "base/material",
      sort: ["id,desc"],
      crudMethod: { ...crudMaterial },
      query: {
        enabled: 1,
      },
    });
  },
  mixins: [presenter(), header()],
  props: {
    // 树状图只显示成品
    isShowOnlyProduct: {
      type: Boolean,
      default: false,
    },
    // 核报价专用（去除--克重）
    workType: {
      type: String,
      default: "",
    },
    // 本弹窗的id
    layerid: {
      type: String,
      default: "",
    },
    multiple: {
      // 单/多选
      type: Boolean,
      default: true,
    },
    fatherMaterial: {
      // 父组件已有的物料
      type: Array,
      default() {
        return [];
      },
    },
    materialType: {
      // 父组件需要的基础类型
      type: Array,
      default() {
        return [];
      },
    },
    searchMsg: {
      type: String,
      default: "",
    },
    layerid: {
      type: String,
      default: "",
    },
    show: {
      type: Boolean,
    },
    warehouseId: {
      type: String,
      default: "",
    },
    //  是否需要库存，1：不需要，0：需要
    isInventory: {
      type: Number || String,
      default: 1,
    },
    // 保养模块判断 是否是设备物料
    Range: {
      type: String,
      default: "",
    },
    // 设备的id
    machineId: {
      type: String,
      default: "",
    },
    // 是否为模块添加
    isModleAdd: {
      type: Boolean,
      default: false,
    },
  },
  // 保存初始参数 刷新时候用
  initQuery: {},
  data() {
    const validWeight = (rules, value, callback) => {
      const reg = /^[1-9][0-9]*$/;
      if (value === null || value === "") {
        return callback();
      } else if (!reg.test(Number(value))) {
        return callback(new Error("克重必须为正整数"));
      } else {
        this.form.weight = new Number(value);
        return callback();
      }
    };
    return {
      wlTypes: [],
      loading: false,
      treeData: [],
      tabelData: [],
      selectedList: [],
      defaultProps: {
        children: "children",
        label: "label",
        disabled: "enabled",
      },
      // 物料请求参数
      query: {
        brandId: null,
        weight: null,
        measurement: null,
        blurry: null,
        current: 1,
        size: 10,
        total: 0,
        typeId: "",
        sort: [],
        enabled: true,
        workGroup: "",
        isInventory: this.isInventory,
      },
      // 显隐表单
      showForm: false,
      // 物料
      materialTypes: [],
      // 默认仓库
      warehouse: [],
      // 默认库位
      location: [],
      // 基础物料类型
      sysMaterialTypes: [],
      // 物料等级
      levels: [],
      // 物料品牌
      brands: [],
      form: {
        id: null,
        code: "",
        name: "",
        brandId: "", // 品牌id
        levelId: "", // 等级id
        size: "",
        sysMaterialType: "", // 基础类型
        typeId: null, // 物料类型
        enabled: true,
        unit: "", // 单位
        weight: "", // 克重
      },
      rules: {
        name: [{ required: true, message: "请输入物料名称", trigger: "blur" }],
        // code: [{ required: true, message: '请输入物料编号', trigger: 'blur' }],
        typeId: [
          { required: true, message: "请选择物料类型", trigger: "blur" },
        ],
        sysMaterialType: [
          { required: true, message: "请选择物料类型", trigger: "blur" },
        ],
        weight: [
          {
            required: true,
            validator: validWeight,
            trigger: "blur",
          },
        ],
        corrugatedId: [
          { required: true, message: "请选择瓦别", trigger: "blur" },
        ],
        unit: [{ required: true, message: "请输入物料单位", trigger: "blur" }],
        size: [{ required: true, message: "请输入物料尺寸", trigger: "blur" }],
        corrugatedLayers: [
          { required: true, message: "请输入瓦层", trigger: "blur" },
        ],
      },
      brandOptions: [],
      tableColumn: [],
      configurationArr: [],
    };
  },
  computed: {
    isCheckW() {
      let rst = "";
      this.form.sysMaterialType === "ROLL_PAPER" ||
      this.form.sysMaterialType === "STICKER" ||
      this.form.sysMaterialType === "SHEET_PAPER"
        ? (rst = true)
        : (rst = false);
      return rst;
    },
    sizeLabel() {
      let rst = "";
      this.form.sysMaterialType === "ROLL_PAPER" ||
      this.form.sysMaterialType === "STICKER"
        ? (rst = "门幅")
        : (rst = "尺寸");
      return rst;
    },
    wLabel() {
      let rst = "";
      this.form.sysMaterialType === "ROLL_PAPER" ||
      this.form.sysMaterialType === "STICKER" ||
      this.form.sysMaterialType === "SHEET_PAPER"
        ? (rst = "克重")
        : (rst = "重量");
      return rst;
    },
  },
  watch: {
    fatherMaterial: {
      handler(newval, oldval) {
        this.selectedList = JSON.parse(JSON.stringify(newval)) || [];
        console.log(newval, "newval", this.selectedList);
        this.$nextTick(() => {
          this.tabelData.forEach((item) => {
            if (
              this.selectedList.find((it) => it.materialId === item.materialId)
            ) {
              this.$refs.materialTable.toggleRowSelection(item, true);
            }
          });
        });
      },
      immediate: true,
    },
    searchMsg(val) {
      this.query.blurry = val;
    },
    show(newval) {
      if (newval) {
        this.selectedList = JSON.parse(JSON.stringify(this.fatherMaterial));
        this.$nextTick(() => {
          this.tabelData.forEach((item) => {
            if (
              this.selectedList.find((it) => it.materialId === item.materialId)
            ) {
              this.$refs.materialTable.toggleRowSelection(item, true);
            }
          });
        });
      } else {
        console.log(1212);

        this.selectedList = [];
        this.$refs.materialTable.clearSelection();
      }
    },
  },
  created() {
    bus.$on("refresh", this.getTableColumn);
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("refresh");
  },
  mounted() {
    // 初始参数保留下来
    Object.assign(this.$options.initQuery, this.query);
    this.searchMsg ? (this.query.blurry = this.searchMsg) : "";
    this.getMatTypeTree();
    this.getMaterialSysType();
    this.getMaterialLvs();
    this.getMaterialBrands();
    this.loadTypes();
    this.getWlType();
    this.getTableColumn();
    this.getBrandOptions();
  },
  methods: {
    columnConfig() {
      this.$layer.iframe({
        content: {
          content: ColumnConfig,
          parent: this,
          data: {
            formData: this.configurationArr,
          },
        },
        area: ["1000px", "650px"],
        title: "栏目设置",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(1000, 650),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
      });
    },
    async getTableColumn() {
      // 原始数据
      const mockData2 = findConfig("1342");
      this.configurationArr = [mockData2];
      // 处理后数据(select数据+操作项添加)
      const data2 = JSON.parse(JSON.stringify(mockData2));
      this.tableColumn = data2.layoutDetailsDtos;
    },
    // 复制
    async handleClickCopy(row, crud) {
      delete row.id;
      delete row.code;
      this.getMaterialLvs();
      this.getMaterialBrands();
      this.getMaterialSysType();
      this.warehouseVisible();
      crud.toEdit(row);
      // delete row.id
      // delete row.code
      // const res = await crudMaterial.add(row)
      // if(res.success){
      //   this.$message.success('复制添加成功')
      // }
      // const res = await crudMaterial.add(row)
      // if (res.success) {
      //   this.$message.success('复制添加成功')
      // }
    },
    damageCalc() {
      if (this.form.sysMaterialType === "CORRUGATED") {
        const list = this.form.size.split("*");
        const rst = list[0] - 5 + list[1] - 5;
        this.$set(this.form, "edgeDamage", rst);
      }
    },
    typeChange(e) {},
    getWlType() {
      queryCorrugated().then((res) => {
        if (res.success) {
          this.wlTypes = res.data.content;
        }
      });
    },
    queryBrand() {
      this.getMaterialBrands();
    },
    querySysMaterialType() {
      this.getMaterialSysType();
    },

    // 默认仓库
    async warehouseVisible() {
      const {
        data: { content },
      } = await getWarehouse();
      this.warehouse = content;
    },

    // 默认库位
    async locationChange(id) {
      if (id) {
        const {
          data: { content },
        } = await queryLocationListByWarehouseId({ id });
        this.location = content;
      } else {
        this.location = [];
      }
    },

    // 点击类型树
    handleNodeClick(data) {
      if (data.enabled) {
        return;
      }
      this.query.typeId = data.id;
      this.loading = true;
      this.getMaterial();
    },
    // 获取类型树
    async getMatTypeTree() {
      let res = "";
      this.loading = true;
      if (this.materialType.length > 0) {
        res = await crudMat.getMaterialBybase(this.materialType);
      } else {
        res = await getMatTypeTree();
      }
      if (res.success) {
        this.loading = false;
        this.handleEnabled(res.data.content);
        if (this.isShowOnlyProduct) {
          this.treeData = res.data.content.filter(
            (item) => item.name === "成品"
          );
        } else {
          this.treeData = res.data.content;
        }

        for (var i = 0; i <= this.treeData.length - 1; i++) {
          if (!this.treeData[i].enabled) {
            this.query.typeId = this.treeData[i].pid || this.treeData[i].id;
            this.loading = true;
            this.getMaterial();
            return;
          }
        }
      }
    },
    // 搜索
    search() {
      this.query.current = 1;
      this.loading = true;
      this.getMaterial();
    },
    // 刷新
    refresh() {
      // 刷新时候清除选中 清除高亮
      this.$nextTick(() => {
        this.$refs.tree.setCheckedKeys([]);
        this.$refs.tree.setCurrentKey();
      });
      Object.assign(this.query, this.$options.initQuery);
      this.loading = true;
      this.getMaterial();
    },
    // 改变enabled
    handleEnabled(data) {
      data
        .filter((item) => !item.enabled)
        .forEach((item) => {
          data.splice(
            data.findIndex((it) => it.id === item.id),
            1
          );
        });
      data.forEach((item) => {
        item.enabled = !item.enabled;
        if (item.children && item.children.length > 0) {
          this.handleEnabled(item.children);
        }
      });
    },
    // 获取物料
    async getMaterial() {
      if (this.Range == "DeviceMaterial") {
        const res = await request({
          url: `/erp/machine-accessories/machineId?id=${this.machineId}`,
          method: "get",
        });
        if (res.success) {
          this.loading = false;
          this.query.total = res.data.totalElements;
          res.data.content.forEach((item, index) => {
            item.materialId = item.id;
            item.code = item.materialCode;
            item.name = item.materialName;
            item.finalPrice = 0;
            item.serialNumber = index + 1;
          });
          this.tabelData = res.data.content;
        }
      } else {
        this.query.warehouseId = this.warehouseId;
        if (this.materialType.length > 0) {
          this.query.workGroup = this.materialType;
        } else {
          delete this.query.workGroup;
        }
        const res = await request({
          url: `/base/material?${qs.stringify(this.query, { indices: false })}`,
          method: "get",
        });

        if (res.success) {
          this.loading = false;
          this.query.total = res.data.totalElements;
          res.data.content.forEach((item) => (item.materialId = item.id));

          res.data.content.forEach((item, index) => {
            item.serialNumber = index + 1;
          });

          this.tabelData = res.data.content;
          this.$nextTick(() => {
            if (this.query.typeId) {
              this.$refs.tree.setCurrentKey(this.query.typeId);
            }
            this.tabelData.forEach((item) => {
              if (
                this.selectedList.find(
                  (it) => it.materialId === item.materialId
                )
              ) {
                this.$refs.materialTable.toggleRowSelection(item, true);
              }
            });
          });
        }
      }
    },
    // 删除物料
    cancel({ row }) {
      this.selectedList = this.selectedList.filter(
        (item) => item.materialId !== row.materialId
      );
      this.$nextTick(() => {
        this.tabelData.forEach((item) => {
          if (row.materialId === item.materialId) {
            this.$refs.materialTable.toggleRowSelection(item);
          }
        });
      });
    },
    // 页面参数变化
    handleSizeChange(val) {
      this.query.size = val;
      this.loading = true;
      this.getMaterial();
    },
    handleCurrentChange(val) {
      this.query.current = val;
      this.loading = true;
      this.getMaterial();
    },
    // 取消
    exit() {
      this.selectedList = [];
      this.$emit("reception");
      this.$layer.close(this.layerid);
    },
    // 确定
    submit(selectList) {
      if (selectList && this.isModleAdd) {
        this.selectedList = [];
        this.selectedList.push(selectList);
      }
      if (this.selectedList.length > 0) {
        bus.$emit("reception", this.selectedList);
        this.$emit("reception", this.selectedList);
        this.selectedList = [];
        this.$layer.close(this.layerid);
      } else {
        this.$message({
          message: "还未选择物料",
          type: "warning",
        });
      }
    },
    // 获取物料基础类别
    async getMaterialSysType() {
      const res = await EnumInterface.queryMaterialType();
      if (res.success) {
        const e = res.data;
        const list = [];
        // 拆分枚举，拼接成数组
        for (const key in e) {
          const obj = {};
          obj.id = key;
          obj.name = e[key];
          list.push(obj);
        }
        this.sysMaterialTypes = list;
      }
    },
    // 获取物料等级
    async getMaterialLvs() {
      const res = await crudMaterial.materialLevel();
      if (res.success) {
        this.levels = res.data.content;
      }
    },

    // 获取物料品牌
    async getMaterialBrands() {
      const res = await crudMaterial.materialBrand();
      if (res.success) {
        this.brands = res.data.content;
      }
    },
    // 自动取名
    autoComplete() {
      if (!this.form.weight || !this.form.brandId || !this.form.typeId) return;
      this.form.name =
        this.form.weight +
        "g" +
        this.$refs.brandSelect.selected.currentLabel +
        this.$refs.typesel.selectedNodes[0].label;
    },
    // 获取物料类型树
    async loadTypes() {
      const res = await crudMat.queryMatType();
      if (res.success) {
        this.materialTypes = res.data.content;
        this.materialTypes.forEach((item) => this.loadSupTypes(item));
      }
    },
    loadSupTypes(data) {
      const _that = this;
      async function fn(data) {
        data.isDisabled = !data.enabled;
        if (data.hasChildren) {
          _that.$set(data, "children", []);
          const res = await crudMat.queryMatType({ pid: data.id });
          if (res.success) {
            data.children = res.data.content;
            data.children.forEach((item) => fn(item));
          }
        }
      }
      fn(data);
    },
    // 提交表单

    [CRUD.HOOK.afterSubmit](crud, form) {
      this.getMatTypeTree();
    },
    // submitForm() {
    //   this.$refs.form.validate(async(flag, msg) => {
    //     if (!flag) return
    //     const res = await crudMaterial.add(this.form)
    //     if (res.success) {
    //       this.showForm = false
    //       this.$message({
    //         message: '新增成功',
    //         type: 'success',
    //         duration: 1000
    //       })
    //       this.$refs.form.resetFields()
    //       this.getMatTypeTree()
    //     }
    //   })
    // },
    // 下拉框展开 隐藏禁用的 且子元素都隐藏了就隐藏箭头
    openTree() {
      const _that = this;

      function fn2(arr, dom) {
        arr.forEach((it) => {
          if (it.id === dom.dataset.id) {
            if (it.children && it.children instanceof Array) {
              if (!it.children.some((el) => el.enabled)) {
                dom.children[0].children[0].style.display = "none";
              }
            }
          } else {
            if (
              it.children &&
              it.children instanceof Array &&
              it.children.length > 0
            ) {
              fn2(it.children, dom);
            }
          }
        });
      }

      function fn(dom) {
        _that.materialTypes.forEach((it) => {
          if (it.id === dom.dataset.id) {
            if (it.children && it.children instanceof Array) {
              console.log();

              if (!it.children.some((el) => el.enabled)) {
                dom.children[0].children[0].style.display = "none";
              }
            }
          } else {
            if (
              it.children &&
              it.children instanceof Array &&
              it.children.length > 0
            ) {
              fn2(it.children, dom);
            }
          }
        });
      }

      // this.$nextTick(() => {
      //   console.log(this.$refs.typesel)
      //   let res = document.querySelectorAll('.vue-treeselect__option')
      //   res.forEach(dom => fn(dom))
      // })
    },
    // 全选
    selectAll(val) {
      if (val.length > 0) {
        val.forEach((item) => {
          if (this.selectedList.find((it) => it.materialId === item.id)) {
            this.selectedList = this.selectedList.filter(
              (it) => it.materialId !== item.id
            );
          } else {
            this.selectedList.unshift(item);
          }
        });
      } else {
        this.tabelData.forEach((item) => {
          if (this.selectedList.find((it) => it.materialId === item.id)) {
            this.selectedList = this.selectedList.filter(
              (it) => it.materialId !== item.id
            );
          }
        });
      }
      if (!this.multiple && this.selectedList.length > 1) {
        this.$message.error("此处只能单选物料");
      }
    },
    // row勾选变化
    rowSelect(val, row) {
      if (this.selectedList.find((item) => item.materialId === row.id)) {
        this.selectedList = this.selectedList.filter(
          (item) => item.materialId !== row.id
        );
      } else {
        this.selectedList.unshift(row);
      }
      if (!this.multiple && this.selectedList.length > 1) {
        return this.$message.error("此处只能单选物料");
      }
      if (!this.multiple && this.selectedList.length === 1) {
        this.$emit("reception", this.selectedList[0]);
        bus.$emit("reception", this.selectedList);
        this.selectedList = [];
        if (this.$refs.materialTable) {
          this.$refs.materialTable.clearSelection();
          this.$layer.close(this.layerid);
        }
        // this.$refs.materialTable.clearSelection();
        // this.$layer.close(this.layerid);
      }
    },
    // 双击行选中
    handleRowDblClick(row) {
      // 检查当前行是否已经被选中
      const isSelected = this.selectedList.find(
        (item) => item.materialId === row.id
      );

      if (isSelected) {
        // 如果已选中，则取消选中
        this.selectedList = this.selectedList.filter(
          (item) => item.materialId !== row.id
        );
        this.$refs.materialTable.toggleRowSelection(row, false);
      } else {
        // 如果未选中，则选中该行
        this.selectedList.unshift(row);
        this.$refs.materialTable.toggleRowSelection(row, true);

        // 如果是单选模式且已选中一个，则提交
        if (!this.multiple && this.selectedList.length === 1) {
          this.$emit("reception", this.selectedList[0]);
          bus.$emit("reception", this.selectedList);
          this.selectedList = [];
          if (this.$refs.materialTable) {
            this.$refs.materialTable.clearSelection();
            this.$layer.close(this.layerid);
          }
        }
      }

      // 多选模式下，超过限制提示
      if (!this.multiple && this.selectedList.length > 1) {
        this.$message.error("此处只能单选物料");
      }
    },
    async getBrandOptions() {
      const res = await request({
        url: `/base/material/materialBrand`,
        method: "get",
      });
      if (res.success) {
        this.brandOptions = res.data.content;
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.material {
  width: 100%;
  height: 100%;

  .main {
    &.h60 {
      height: 60%;
    }

    &.h100 {
      height: 100%;
    }

    display: flex;

    .left {
      // flex: 1;
      padding: 5px;
      background-color: #efefef;
      border: 1px solid #cccccc;
      overflow: scroll;

      .panel {
        height: 100%;
        background-color: #f9f9fb;

        ::v-deep .el-checkbox__inner {
          display: none;
        }
      }
    }

    .right {
      // flex: 3;
      background-color: #efefef;
      margin-left: 5px;
      padding: 5px;
      border: 1px solid #cccccc;

      .panel {
        background-color: #f9f9fb;
        height: 100%;

        .search {
          padding: 5px;
          display: flex;
          align-items: center;
          justify-content: space-between;

          .label {
            width: 80px;
          }

          .el-button.refresh {
            margin-left: 5px;
            height: 30px;
            background-color: #bbb;
            color: #fff;
          }
        }

        .el-table {
          height: 80%;
          overflow: auto;
        }

        .el-pagination {
          background-color: #fff;
        }
      }
    }
  }

  .select-list {
    padding: 5px;
    border: 1px solid #cccccc;
    background-color: #efefef;
    display: flex;
    align-items: center;

    .txt {
      div:first-child {
        background-color: #ffffff;
        height: 220px;
        display: flex;
        align-items: center;
        justify-content: center;

        div:first-child {
          width: 20px;
          font-weight: bold;
        }
      }
    }
  }

  .bottom {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 5px;
  }
}
</style>
