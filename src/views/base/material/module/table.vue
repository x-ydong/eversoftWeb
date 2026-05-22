<template>
  <div class="app-container">
    <div class="dynamicForm">
      <!-- 顶部搜索栏 -->
      <AdvancedForm
        ref="searchForm"
        form-name="'searchForm'"
        :configuration="configuration"
        :configuration-arr="configurationArr"
        :delivery-button-data="buttonData"
        :fun-type="funType"
        @doSearch="doSearch"
        @doReset="doReset"
        @layout_refresh="hanleLayoutData"
      />
      <!-- 按钮 -->
      <div class="buttons">
        <el-button
          v-for="(item, index) in buttonList"
          :key="index"
          style="margin: 2px 10px 2px 0px"
          :type="item.col"
          size="mini"
          :loading="item.btnLoading"
          :icon="item.icon"
          @click="handleClick(item.type)"
        >
          {{ item.text }}
        </el-button>
        <el-upload
          class="file_upload"
          :action="baseUrl + '/' + url + '/importExcel'"
          :file-list="fileList"
          :headers="headers"
          :show-file-list="false"
          :on-success="uploadSuccess"
          :http-request="customUpload"
          :before-upload="beforeAvatarUpload"
          :on-error="uploadError"
        >
          <el-button
            v-if="handleDisabled($store, permission.add)"
            style="margin: 2px 10px 2px 0px"
            :loading="importLoading"
            class="filter-item"
            size="mini"
            type="primary"
            icon="el-icon-download"
          >导入</el-button>
        </el-upload>
        <el-button
          style="margin: 2px 10px 2px 0px"
          size="mini"
          type="primary"
          @click="openDialog"
        >
          批量修改物料单价、指导价
        </el-button>
      </div>
      <!-- table -->
      <AdvancedForm
        ref="table"
        :loading="loading"
        :configuration="tableConfiguration"
        :table-data="tableData"
        :pager="pager"
        funType="search"
        :status-show-btn="false"
        @tableBtnClick="tableBtnClick"
        @queryTableData="getTableData"
        @switchChange="changeEnabled"
        @selection_change="selectionChange"
        rowKey="id"
      >
        <!-- 选择checkbox根据需要添加 -->
        <template slot="selection">
          <el-table-column type="selection" width="55" :reserve-selection="true"/>
        </template>
      </AdvancedForm>
    </div>

    <!--表单渲染-->
    <eForm
      ref="materialform"
      :brands="materialBrands"
      :sys-material-types="sysMaterialTypes"
      :warehouse="warehouse"
      :location="location"
      :levels="materialLevels"
      @refresh="doSearch"
    />
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { initData, download } from '@/api/data';
import {
  downloadFile
} from '@/utils/index';
import EnumInterface from "@/api/enum";
import CRUD, { presenter, header } from "@crud/crud";
import crudMaterial from "@/api/base/material";
import { getWarehouse } from "@/api/base/dict";
import { queryLocationListByWarehouseId } from "@/api/logistics/manage";
import eForm from "./form";
import changePrice from "./changePrice";
import { handleDisabled } from "@/utils";
import AdvancedForm from "@/components/AdvancedForm";
import { buttonDataPermission } from "@/utils/permission";
import { getToken } from '@/utils/auth';
import request from '@/utils/request';
import { defaultWindowSize, iframeLocation } from '@/utils/index.js'
import bus from "@/utils/bus";
export default {
  name: "Material",
  components: {
    eForm,
    AdvancedForm
  },
  cruds() {
    return CRUD({
      title: "物料",
      url: "base/material",
      sort: ["id,desc"],
      crudMethod: { ...crudMaterial },
      query: {
        enabled: "true",
      },
    });
  },
  mixins: [presenter(), header()],
  props: {
    typeId: {
      type: String,
      required: true,
    },
  },
  data() {
    return {
      baseUrl:
        process.env.NODE_ENV === 'development'
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      url: '/base/material',
      title: '物料',
      fileList: [],
      importLoading: false,
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 240,
        visible: true,
        buttonData: [
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看/编辑",
            btnPermissionSingle: "material:edit",
          },
          {
            type: "primary",
            icon: "el-icon-copy-document",
            handleType: "copy",
            text: "复制",
            btnPermissionSingle: "material:copy",
          },
        ],
      },
      // 自定义按钮
      buttonList: [
        {
          col: "primary",
          type: "add",
          text: "新增",
          btnPermissionSingle: "material:add",
          btnLoading: false,
          icon: 'el-icon-plus'
        },
        {
          col: "primary",
          type: "download",
          text: "导出",
          btnPermissionSingle: "material:add",
          btnLoading: false,
          icon: 'el-icon-upload2',
        },
      ],
      configurationArr: [],
      buttonData: [],
      pager: {
        current: 1,
        size: 10,
      },
      loading: true,
      emptyColumn: {
        visible: true,
      },
      tableData: {},
      funType: "search",
      selectData: [],
      formData: {
        enabled: "true",
      },
      // 物料等级
      materialLevels: [],
      // 物料基础类别
      sysMaterialTypes: [],
      // 物料品牌
      materialBrands: [],
      // 默认仓库
      warehouse: [],
      // 默认库位
      location: [],
      tableColumn: [],
      permission: {
        add: ["admin", "material:add"],
        edit: ["admin", "material:edit"],
        del: ["admin", "material:del"],
      },
      materialids: [],
      form: {
        unitPrice: "",
        guidePrice: "",
      },
    };
  },
  watch: {
    typeId(val) {
      this.query.typeId = val;
      let current = 1;
      this.pager.current = current;
      this.getTableData(this.pager);
    },
  },
  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem('dbName')
      }
    }
  },
  created() {
    // this.getTableColumn();
    this.hanleLayoutData();
    bus.$on("updataAllPrice", this.updataAllPrice);
    this.buttonList = buttonDataPermission(
      this.buttonList,
      "btnPermissionSingle"
    );
    this.tableOperate.buttonData = buttonDataPermission(
      this.tableOperate.buttonData,
      "btnPermissionSingle"
    );
  },
  destroyed() {
    bus.$off("updataAllPrice");
  },
  methods: {
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      this.formData = this.$refs["searchForm"].returnFormData();
      this.getTableData(this.pager);
    },
    /**
     * doReset（重置表单）
     */
    doReset() {
      this.$refs["searchForm"].copyFromData({
          enabled: "true",
      });
      this.formData = this.$refs["searchForm"].returnFormData();
      this.pager.current = 1;
      this.getTableData({ current: 1, size: 10 });
    },
    // 获取表格数据
    async getTableData(paper) {
      this.loading = true;
      let params = Object.assign({}, paper, this.formData);
      params.typeId = this.query.typeId;
      params = this.removeEmptyValues(params);
      const res = await initData(this.url, params);
      this.loading = false;
      if (res.success) {
        this.tableData = res.data;
      }
    },
    // 处理空数据
    removeEmptyValues(obj) {
      return Object.entries(obj).reduce((acc, [key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          acc[key] = value;
        }
        return acc;
      }, {});
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 原始数据
      const mockData = findConfig("1340");
      const mockData2 = findConfig("1341");
      // 处理后数据(select数据+操作项添加)
      const data1 = JSON.parse(JSON.stringify(mockData));
      const data2 = JSON.parse(JSON.stringify(mockData2));
      data2.layoutDetailsDtos.push(this.tableOperate);
      data2.layoutDetailsDtos.push(this.emptyColumn);
      this.configuration = data1.layoutDetailsDtos;
      this.tableConfiguration = data2.layoutDetailsDtos;
      this.configurationArr = [mockData, mockData2];
      this.getTableData();
      getSelectData(data1.layoutDetailsDtos);
      this.$nextTick(() => {
        this.$refs["searchForm"].copyFromData(this.formData);
        this.formData = this.$refs["searchForm"].returnFormData();
        this.tableConfiguration.forEach(item => {
          if (item.fieldName == 'enabled') {
            item.fixed = 'right';
          }
        })
      })
    },
    stateLoading(type, state = true) {
      this.buttonList.some((v) => {
        if (v.type == type) {
          v.btnLoading = state;
        }
      });
    },
    /**
     *顶部点击事件
     */
    handleClick(val) {
      switch (val) {
        case "add":
          this.addForm();
          break;
        case "download":
          this.doExport(val);
          break;
      }
    },
    // 新增
    addForm() {
      this.crud.toAdd();
    },
    // 导出
    doExport(val) {
      let params = Object.assign(this.pager, this.formData);
      params.sort = ['id,desc'];
      params = this.removeEmptyValues(params);
      this.stateLoading(val)
      download(this.url + '/download', params)
        .then(result => {
          downloadFile(result, this.title + '数据', 'xlsx')
          this.stateLoading(val, false)
        })
        .catch(() => {
          this.stateLoading(val, false)
        })
    },

    // 上传成功后
    uploadSuccess(res, file, fileList) {
      if (!res) {
        this.$message.success('导入成功！')
        this.fileList = []
        this.importLoading = false
        this.doSearch();
      } else {
        // this.$message.error('导入失败')
        downloadFile(res, this.title + '导入失败数据', 'xlsx')
        this.importLoading = false
      }
    },
    // 自定义上传
    customUpload(content) {
      const params = new FormData()
      params.append('file', content.file)
      request({
        url: content.action,
        method: 'post',
        data: params,
        header: content.headers
      })
        .then((res) => {
          if (res.code === 20002) {
            request({
              url: content.action.replace('importExcel', 'failExcel'),
              method: 'post',
              responseType: 'blob'
            }).then((res2) => {
              downloadFile(res2, this.title + '导入失败数据', 'xlsx')
              this.importLoading = false
            })
          }
          if (res.code === 20000) {
            this.$message.success('导入成功！')
            this.fileList = []
            this.importLoading = false
            this.doSearch()
          }
        })
        .catch((err) => {
          console.log(err, 'err')
        })
    },

    // 文件上传前校验格式
    beforeAvatarUpload(file) {
      this.importLoading = true
      const Xls = file.name.split('.')
      if (Xls[Xls.length - 1] === 'xls' || Xls[Xls.length - 1] === 'xlsx') {
        return file
      } else {
        this.$message.error('上传文件只能是 xls/xlsx 格式!')
        this.importLoading = false
        return false
      }
    },

    // 上传失败
    uploadError(error) {
      if (error) {
        setTimeout(() => {
          this.importLoading = false
          this.$message.error('发生一些未知的错误...请稍后重试')
        }, 300)
      }
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      console.log(row, handleType);
      switch (handleType) {
        case 'review':
          // 接口获取信息 row替换为接口获取的信息
          let data = row;
          // 打开form弹窗
          console.log('data', data);
          this.crud.toEdit(data);
          break;
        case 'copy':
          this.copyMaterial(row, this.crud);
          break;
        default:
          break;
      }
    },
    /**
     * selectionChange
     */
    selectionChange(val) {
      this.selectData = val;
    },
    saveColumn(data) {
      this.tableColumn = data;
      this.crud.refresh()
    },
    openDialog() {
      if (this.selectData.length > 0) {
        // this.tempSelectedData = [...this.selectData];
        this.layerId = this.$layer.iframe({
          content: {
            content: changePrice,
            parent: this,
            data: {layerid: this.layerId},
          },
          area: ["400px", "240px"],
          title: '修改价格',
          shade: true,
          shadeClose: false,
          offset: iframeLocation(400, 240),
          backgroundColor: '#fff',
          end: () => { }
        })
      } else {
        this.showMessage("警告", "请选择物料进行操作!", "warning")
      }
    },
    async updataAllPrice(form) {
      this.selectData.forEach((item) => {
        item.unitPrice = form.unitPrice;
        item.guidePrice = form.guidePrice;
      });
      const res = await crudMaterial.batchUpdatePrice(this.selectData);
      if (!res.success) {
        this.selectData = [];
        this.$message.error("更新失败");
        return;
      }
      this.$message.success("更新成功");
      this.selectData = [];
      this.getTableData(this.pager);
    },

    handleDisabled,
    // 提交前做的操作
    [CRUD.HOOK.afterValidateCU](crud) {
      if (!crud.form.typeId) {
        this.$message({
          message: "类型不能为空",
          type: "warning",
        });
        return false;
      } else if (!crud.form.sysMaterialType) {
        this.$message({
          message: "基础类型不能为空",
          type: "warning",
        });
        return false;
      }
      return true;
    },
    //   启用编辑，新增时记得调用钩子，加载下拉框数据
    [CRUD.HOOK.afterToCU](crud, form) {
      this.getMaterialLvs();
      this.getMaterialBrands();
      this.getMaterialSysType();
      this.warehouseVisible();
      this.locationChange(form.warehouseId);
      this.$refs.materialform.loadTypes();
    },
    // 复制物料
    async copyMaterial(row, e) {
      const _row = { ...row };
      delete _row.id;
      delete _row.code;
      this.getMaterialLvs();
      this.getMaterialBrands();
      this.getMaterialSysType();
      this.warehouseVisible();
      this.locationChange(_row.warehouseId);
      this.$refs.materialform.loadTypes();
      _row.isCopy = true;
      e.toEdit(_row);
    },
    // 获取物料等级
    getMaterialLvs() {
      crudMaterial.materialLevel().then((res) => {
        if (res.success) {
          this.materialLevels = res.data.content;
        }
      });
    },

    // 获取物料品牌
    getMaterialBrands() {
      crudMaterial.materialBrand().then((res) => {
        if (res.success) {
          this.materialBrands = res.data.content;
        }
      });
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
        let {
          data: { content },
        } = await queryLocationListByWarehouseId({ id });
        this.location = content;
      } else {
        this.location = [];
      }
    },

    // 获取物料基础类别
    getMaterialSysType() {
      EnumInterface.queryMaterialType().then((res) => {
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
      });
    },

    // 改变状态
    changeEnabled(val, index) {
      let flag = ''
      val ? flag = '启用' : flag = '停用'
      this.$confirm(
        '此操作将 "' + flag + '" ' + this.tableData.content[index].name + ", 是否继续？",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
      .then(() => {
        crudMaterial.edit(this.tableData.content[index]).then(() => {
          this.showMessage("成功", `${flag}成功`, "success");
          this.doSearch();
        }).catch(err => {
         this.tableData.content[index].enabled = !val
        })
      }).catch(() => {
        this.tableData.content[index].enabled = !val
      })
    },
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type,
      })
    },

    // 获取表格列配置数据
    getTableColumn() {
      crudMaterial.tableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content;
        }
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
  align-items: center;
}
::v-deep .el-table__header {
  .cell {
    min-width: 40px;
    word-break: keep-all;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }
}
</style>
