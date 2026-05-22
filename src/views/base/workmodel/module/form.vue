<template>
  <div class="model_form">
    <el-dialog
      append-to-body
      :close-on-click-modal="false"
      :before-close="crud.cancelCU"
      :visible="crud.status.cu > 0"
      :title="crud.status.title"
      width="900px"
    >
      <el-form
        ref="form"
        :inline="true"
        :model="form"
        :rules="rules"
        size="small"
        label-width="80px"
      >
        <el-form-item label="业务类别" prop="businessType">
          <el-select
            v-model="form.businessType"
            clearable
            filterable
            placeholder="请选择"
            class="filter-item"
            @visible-change="queryBusType($event)"
          >
            <el-option
              v-for="item in busType"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="成品类别" prop="name">
          <el-input v-model="form.name" style="width: 200px" />
        </el-form-item>
        <el-form-item label="成型工艺">
          <div class="process_box">
            <el-tag
              v-for="(item, index) in form.processes"
              :key="index"
              class="ml-10"
              closable
              @close="handleClose(item)"
              >{{ item.processName }}</el-tag
            >
            <el-button
              size="mini"
              type="primary"
              class="ml-10"
              @click="selectMouldingProcess"
              >选择</el-button
            >
          </div>
        </el-form-item>
        <el-form-item label="所属车间" prop="deptId">
          <treeselect
            v-model="form.deptId"
            :options="depts"
            style="width: 199px"
            placeholder="选择部门"
          />
        </el-form-item>
        <el-form-item label="排程设置" prop="workPlanState">
          <el-select
            v-model="form.workPlanState"
            clearable
            filterable
            placeholder="排程状态"
            class="filter-item"
          >
            <el-option label="未排入" value="未排入" />
            <el-option label="已排入" value="已排入" />
            <el-option label="已提交" value="已提交" />
          </el-select>
        </el-form-item>
        <el-form-item label="产线绑定" prop="lineId">
          <el-select
            v-model="form.lineId"
            clearable
            filterable
            placeholder="请选择"
            class="filter-item"
          >
            <el-option
              v-for="item in allLines"
              :key="item.id"
              :label="item.name"
              :value="item.id"
              :disabled="!item.enabled"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="新增部件" prop="newPartName">
          <el-input
            ref="newPartName"
            v-model.trim="form.newPartName"
            style="width: 200px"
            placeholder="输入新的部件名称"
          />
          <el-button type="primary" @click="addTab(form.newPartName)"
            >新增</el-button
          >
        </el-form-item>
        <div class="img_box">
          <el-upload
            :action="baseUrl + '/oss/file'"
            :headers="headers"
            list-type="picture-card"
            :on-preview="handlePictureCardPreview"
            :on-remove="handleRemove"
            :on-success="handleAvatarSuccess"
            :on-change="handleChange"
            :file-list="imgs"
            :limit="1"
            accept=".jpeg,.jpg,.gif,.png"
            :class="{ disabledUpload: disabledUp }"
            class="enabled-uplod"
          >
            <i class="el-icon-plus" />
          </el-upload>
          <el-dialog :visible.sync="dialogVisible" append-to-body>
            <img width="100%" :src="dialogImageUrl" alt="" />
          </el-dialog>
        </div>

        <!-- 部件tab -->
        <div class="tabs_content">
          <el-tabs
            v-model="tabsValue"
            type="card"
            closable
            @tab-remove="removeTab"
          >
            <el-tab-pane
              v-for="item in form.parts"
              :key="item.id"
              :label="item.name"
              :name="item.id"
            >
              <el-form-item label="纸张类型" style="width: 100%">
                <el-tree
                  :ref="`paperTree${item.id}`"
                  :data="allPapers"
                  :props="props"
                  node-key="mark"
                  :default-expanded-keys="item.defaultPaper"
                  :default-checked-keys="item.defaultPaper"
                  show-checkbox
                  @check-change="paperChange"
                />
              </el-form-item>
              <el-form-item label="工艺选择">
                <div class="process_box">
                  <el-tag
                    v-for="(ele, i) in item.processes"
                    :key="i"
                    class="ml-10"
                    closable
                    @close="subProcessClose(ele, item)"
                    >{{ ele.processName }}</el-tag
                  >
                  <el-button
                    size="mini"
                    type="primary"
                    class="ml-10"
                    @click="selectPartProcess(item)"
                    >选择</el-button
                  >
                </div>
              </el-form-item>
            </el-tab-pane>
          </el-tabs>
        </div>
        <!-- tab end -->
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="crud.cancelCU"> 取消 </el-button>
        <el-button
          :loading="crud.status.cu === 2"
          type="primary"
          @click="toSubmit"
        >
          确认
        </el-button>
      </div>
    </el-dialog>
    <!-- 工艺选择弹窗 -->
    <processSelector
      v-if="processVisable"
      ref="prcstr"
      :mach-process-list="exisitProcess"
      @finishProcessSelect="finishProcessSelect"
    />
  </div>
</template>

<script>
import bus from "@/utils/bus";
import { getDepts, getDeptSuperior } from "@/api/system/dept";
import EnumInterface from "@/api/enum";
import { getToken } from "@/utils/auth";
import { form } from "@crud/crud";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import { LOAD_CHILDREN_OPTIONS } from "@riophae/vue-treeselect";
// import crudModel from '@/api/base/workModel'
import processSelector from "@/components/processSelector";
import CRUD from "@crud/crud";
const defaultForm = {
  id: null,
  deptId: null,
  businessType: null,
  image: null,
  name: null,
  parts: [],
  processes: [],
  enabled: true,
  lineId: null,
  workPlanState: null,
};
export default {
  mixins: [form(defaultForm)],
  // eslint-disable-next-line vue/order-in-components
  components: {
    processSelector,
    Treeselect,
  },
  props: {
    detailInfo: {
      required: true,
      type: Object,
    },
    allPapers: {
      type: Array,
      required: true,
    },
  },

  data() {
    const checkPartsName = (rule, value, callback) => {
      const rst = this.form.parts.find((item) => {
        return item.name === value;
      });
      console.log(value, "value");

      if (!value || value === "") {
        return callback(new Error("请输入新增部件名称！"));
      } else if (rst) {
        return callback(new Error("部件名称重复！"));
      } else {
        callback();
      }
    };
    return {
      depts: [],
      processFlag: null,
      // 将当前所在的工艺列传给工艺选择框的数据
      exisitProcess: [],
      // 前端新增部件id
      tabIndex: null,
      // 当前所展示的tab页
      tabsValue: null,
      processVisable: false,
      // 业务类别
      busType: [],
      baseUrl:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      disabledUp: false,
      dialogVisible: false,
      // 上传后的图片
      imgs: [],
      // 预览框的图片路径
      dialogImageUrl: "",
      rules: {
        name: [{ required: true, message: "请输入名称", trigger: "blur" }],
        businessType: [
          { required: true, message: "业务不能为空", trigger: "blur" },
        ],
        lineId: [{ required: true, message: "产线不能为空", trigger: "blur" }],
        newPartName: [{ validator: checkPartsName, trigger: "blur" }],
      },
      // 所有产线
      allLines: [],
      props: {
        label: "label",
        children: "children",
        isLeaf: "leaf",
      },
      testArr: [
        {
          mark: "2.1",
          children: [
            {
              mark: "2",
            },
            {
              mark: "5",
            },
          ],
        },
        {
          mark: "2.2",
          children: [
            {
              mark: "2.3",
            },
            {
              mark: "1",
            },
          ],
        },
      ],
    };
  },
  computed: {
    headers() {
      return {
        Authorization: getToken(), // 直接从本地获取token就行
        db: sessionStorage.getItem("dbName"),
      };
    },
  },
  mounted() {
    this.loadDepts();
    bus.$on("refresh", this.refresh);
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("refresh");
  },
  methods: {
    refresh() {
      this.$emit("refresh");
    },
    finishProcessSelect(list) {
      if (this.processFlag === "FORMING") {
        this.form.processes = [...list];
      } else {
        const part = this.form.parts.find((item) => {
          return item.id === this.tabsValue;
        });
        part.processes = [...list];
      }
      this.processVisable = false;
    },

    [CRUD.HOOK.afterEditCancel](crud, form) {
      this.imgs = [];
    },

    [CRUD.HOOK.afterValidateCU](crud, form) {
      // 提交后开启校验
      this.rules.newPartName[0].validator = this.checkPartsName;
    },

    [CRUD.HOOK.beforeValidateCU](crud, form) {
      // 提交前去除新增部件名称校验
      this.rules.newPartName[0].validator = (rule, value, callback) => {
        callback();
      };
      // 清除新增部件的id
      this.form.parts.forEach((item) => {
        if (item.isNew) {
          item.id = null;
        }
      });
    },

    // getDepts() {
    //   getDepts().then(res => {
    //     this.depts = res.data.content.map(function(obj) {
    //       obj.isDisabled = !obj.enabled
    //       if (obj.hasChildren) {
    //         obj.children = null
    //       }
    //       return obj
    //     })
    //   })
    // },

    // 获取弹窗内部门数据
    async loadDepts() {
      const res = await getDepts();
      if (res.success) {
        this.depts = res.data.content;
        this.depts.forEach((item) => this.loadSupDepts(item));
      }
    },
    loadSupDepts(data) {
      const _that = this;
      async function fn(data) {
        data.isDisabled = !data.enabled;
        if (data.hasChildren) {
          _that.$set(data, "children", []);
          const res = await getDepts({ pid: data.id });
          if (res.success) {
            res.data.content.forEach((item) => data.children.push(item));
            data.children.forEach((item) => fn(item));
          }
        }
      }
      fn(data);
    },

    // getSupDepts(deptId) {
    //   getDeptSuperior(deptId).then(res => {
    //     const data = res.data.content.content
    //     this.buildDepts(data)
    //     this.depts = data
    //   })
    // },

    // buildDepts(depts) {
    //   depts.forEach(data => {
    //     data.isDisabled = !data.enabled
    //     if (data.children) {
    //       this.buildDepts(data.children)
    //     }
    //     if (data.hasChildren && !data.children) {
    //       data.children = null
    //     }
    //   })
    // },
    // 遍历获取子部门
    // getAllSupDepts(data) {
    //   data.forEach(async item => {
    //     if (item.hasChildren) {
    //       let res = await getDepts({ pid: item.id })
    //       if (res.success) {
    //         if (res.data.content instanceof Array) {
    //           item.children = res.data.content
    //         } else {
    //           item.children = res.data.content.content
    //         }
    //         this.getAllSupDepts(item.children)
    //       }
    //     }
    //   })
    // },

    // 删除tab--删除组件？ yes:二次确认
    removeTab(targetId) {
      const tabs = this.form.parts;
      let activeTab = this.tabsValue;
      if (activeTab === targetId) {
        tabs.forEach((tab, index) => {
          if (tab.id === targetId) {
            const nextTab = tabs[index + 1] || tabs[index - 1];
            if (nextTab) {
              activeTab = nextTab.id;
            }
          }
        });
      }
      this.tabsValue = activeTab;
      this.form.parts = this.form.parts.filter((item) => {
        return item.id !== targetId;
      });
    },

    /*
      新增校验部件名称重复
      新增的tab页选择纸张就用初始数据
      切换已有的tab页就得判断右边已选列表中是否有数据，如果有就得通过初始数据过滤后再显示左边列表
    */
    addTab(newPartName) {
      if (!newPartName) return;
      if (!newPartName.trim()) {
        return;
      }
      this.$refs.form.validateField("newPartName", (valid) => {
        if (valid) {
          return false;
        } else {
          const index = ++this.tabIndex + "";
          this.form.parts.push({
            id: index,
            name: newPartName,
            papers: [],
            processes: [],
            isNew: true,
          });
          // 切换当前tab页为新的tab页
          this.tabsValue = index;
          this.form.newPartName = "";
        }
      });
    },

    // 关闭成型工艺标签
    handleClose(tag) {
      this.form.processes = this.form.processes.filter((item) => {
        return item.processId !== tag.processId;
      });
    },

    // 关闭部件工艺
    subProcessClose(tag, parts) {
      parts.processes = parts.processes.filter((item) => {
        return item.processId !== tag.processId;
      });
    },

    // 选择成型工艺
    selectMouldingProcess() {
      this.processFlag = "FORMING";
      this.exisitProcess = [...this.form.processes];
      this.processVisable = true;
      this.$nextTick(() => {
        this.$refs.prcstr.openProcessDialog();
        this.$refs.prcstr.getTypeByGroup(this.processFlag);
      });
    },

    // 选择部件工艺
    selectPartProcess(item) {
      this.processFlag = "PartProcess";
      this.exisitProcess = [...item.processes];
      this.processVisable = true;
      this.$nextTick(() => {
        this.$refs.prcstr.openProcessDialog();
        this.$refs.prcstr.getPartType();
      });
    },

    // 下拉加载
    queryBusType(e) {
      if (e) {
        this.getBusinessType();
      }
    },

    // 获取业务类别
    getBusinessType() {
      EnumInterface.queryBusinessType().then((res) => {
        if (res.success) {
          const e = res.data;
          const list = [];
          // 拆分枚举，拼接成数组
          for (const key in e) {
            const obj = {};
            obj.value = key;
            obj.label = e[key];
            list.push(obj);
          }
          this.busType = list;
        }
      });
    },

    // 限制图添加按钮
    handleChange(file, fileList) {
      this.disabledUp = fileList.length >= 1;
    },

    // 文件上传成功时的钩子
    handleAvatarSuccess(res, file, fileList) {
      this.imgs = fileList;
      this.form.image = res.data.content;
    },

    // 删除图片
    handleRemove(file, fileList) {
      this.imgs = fileList;
      this.disabledUp = fileList.length >= 1;
    },

    // 图片预览
    handlePictureCardPreview(file) {
      this.dialogImageUrl = file.url;
      this.dialogVisible = true;
    },

    paperChange(data) {
      let arr = [];
      const res = this.form.parts.find((item) => item.id === this.tabsValue);
      this.$refs[`paperTree${res.id}`][0]
        .getCheckedKeys(true)
        .forEach((key) => {
          arr = [...arr, ...this.filterPapers(this.allPapers, key)];
        });
      res.papers = arr;
    },
    // 遍历筛选出选中的纸张
    filterPapers(arr, key) {
      function fn(arr, key) {
        let res = [];
        for (let j = 0; j < arr.length; j++) {
          if (arr[j].mark === key) {
            res.push(arr[j]);
          } else {
            if (arr[j].children && arr[j].children.length > 0) {
              res = [...res, ...fn(arr[j].children, key)];
            }
          }
        }
        return res;
      }
      return fn(arr, key);
    },
    // 保存表单
    toSubmit() {
      this.crud.submitCU();
      // if (this.form.parts && this.form.parts.length > 0) {
      //   try {
      //     this.form.parts.forEach(item => {
      //       if (!(item.processes.find(it => it.processName === '制版') && item.processes.find(it => it.processName === '印刷'))) {
      //         throw new Error(JSON.stringify(item))
      //       }
      //     })
      //   } catch (err) {
      //     this.tabsValue = JSON.parse(err.message).id
      //     this.$message.error(`${JSON.parse(err.message).name}不能缺少制版或者印刷工艺`)
      //   }
      // } else {
      //   this.crud.submitCU()
      // }
    },
  },
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}

.process_box {
  width: 493px;
  border: 1px solid #ddd;
  padding: 10px;
  border-radius: 3px;
}

.tabs_content {
  padding: 0 10px;
}
.img_box {
  // width: 160px;
  // height: 160px;
  position: absolute;
  right: 190px;
  top: 84px;
}
.el-tree {
  width: 100%;
  margin-bottom: 10px;
  ::v-deep .el-tree__empty-block {
    width: 200px !important;
  }
}
::v-deep .img_box .el-upload-list--picture-card .el-upload-list__item {
  width: 100px;
  height: 100px;
}
</style>

<style>
.img_box .enabled-uplod .el-upload--picture-card {
  position: absolute !important;
  top: 0 !important;
  right: 0 !important;
  transition: all 1s; 
  line-height: 100px;
  width: 100px;
  height: 100px;
}

.img_box .disabledUpload .el-upload--picture-card {
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
  z-index: -1;
  opacity: 0;
}
</style>
